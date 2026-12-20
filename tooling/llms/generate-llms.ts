import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import ts from "typescript";
import { parse as parseSfc } from "vue/compiler-sfc";

export const DEFAULT_SHOWCASE_SITE_URL = "https://branding.appliedentropy.dev/";

interface ComponentPageMeta {
  slug: string;
  title: string;
  summary: string;
  tier: 1 | 2 | "specialist";
  subpath?: string;
  category: string;
  order: number;
  components: string[];
  vueFile: string;
}

interface ExamplePageMeta {
  slug: string;
  title: string;
  summary: string;
  category: string;
  order: number;
  fullPage?: boolean;
}

interface DemoStageDoc {
  title: string;
  description?: string;
  nativeHtml?: string;
  vueCode?: string;
}

interface TableData {
  headers: string[];
  rows: string[][];
}

interface ComponentDocContent {
  title: string;
  description: string;
  packagePath?: string;
  stages: DemoStageDoc[];
  propsApi: Record<string, string>[];
  eventsApi: Record<string, string>[];
  slotsApi: Record<string, string>[];
  attributesApi: Record<string, string>[];
  classesApi: Record<string, string>[];
}

type EvalValue = string | number | boolean | undefined | EvalValue[] | { [key: string]: EvalValue };

interface AstNodeLike {
  type?: number;
  tag?: string;
  content?: string | AstNodeLike;
  props?: AstPropLike[];
  children?: AstNodeLike[];
}

interface AstPropLike {
  type?: number;
  name?: string;
  arg?: AstNodeLike;
  exp?: AstNodeLike;
  value?: { content?: string };
}

export interface GeneratedLlmCorpus {
  files: Map<string, string>;
  componentCount: number;
  exampleCount: number;
}

function normalizeSiteUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return DEFAULT_SHOWCASE_SITE_URL;
  }
  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
}

function escapeCell(value: string | undefined): string {
  if (!value) {
    return "";
  }
  return value.replaceAll("\r\n", "\n").replaceAll("\n", " ").replaceAll("|", "\\|").trim();
}

function renderMarkdownTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  const headerLine = `| ${headers.map(escapeCell).join(" | ")} |`;
  const sepLine = `| ${headers.map(() => "---").join(" | ")} |`;
  const bodyLines = rows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`);
  return [headerLine, sepLine, ...bodyLines].join("\n");
}

function normalizeInlineWhitespace(text: string): string {
  return text.replaceAll(/\s+/g, " ").trim();
}

function buildBrandAssetPathMap(repoRoot: string): Map<string, string> {
  const filePath = resolve(repoRoot, "apps/showcase/src/lib/brandAssets.ts");
  const source = readFileSync(filePath, "utf8");
  const sf = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true);
  const imports = new Map<string, string>();
  const map = new Map<string, string>();

  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier)) {
      const name = stmt.importClause?.name?.text;
      if (name) {
        const cleaned = stmt.moduleSpecifier.text.replace(/^(?:\.\.\/)+/, "");
        imports.set(name, cleaned);
      }
    }
  }

  for (const stmt of sf.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || decl.name.text !== "brandAssets" || !decl.initializer) {
        continue;
      }
      const init = unwrapExpression(decl.initializer);
      if (!ts.isObjectLiteralExpression(init)) continue;
      for (const prop of init.properties) {
        if (ts.isShorthandPropertyAssignment(prop)) {
          const resolved = imports.get(prop.name.text);
          if (resolved) map.set(`brandAssets.${prop.name.text}`, resolved);
        } else if (ts.isPropertyAssignment(prop)) {
          const key = propertyKeyName(prop.name);
          if (!key) continue;
          const val = unwrapExpression(prop.initializer);
          if (ts.isIdentifier(val)) {
            const resolved = imports.get(val.text);
            if (resolved) map.set(`brandAssets.${key}`, resolved);
          } else if (ts.isObjectLiteralExpression(val)) {
            for (const nested of val.properties) {
              if (ts.isPropertyAssignment(nested)) {
                const nestedKey = propertyKeyName(nested.name);
                const nestedVal = unwrapExpression(nested.initializer);
                if (nestedKey && ts.isIdentifier(nestedVal)) {
                  const resolved = imports.get(nestedVal.text);
                  if (resolved) map.set(`brandAssets.${key}.${nestedKey}`, resolved);
                }
              }
            }
          }
        }
      }
    }
  }

  return map;
}

function unwrapExpression(expr: ts.Expression): ts.Expression {
  let current = expr;
  while (
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isParenthesizedExpression(current) ||
    ts.isTypeAssertionExpression(current) ||
    ts.isNonNullExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

function propertyKeyName(name: ts.PropertyName): string | undefined {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text;
  }
  return undefined;
}

function extractConstExpressions(
  scriptContent: string,
  fileName: string,
): Map<string, ts.Expression> {
  const sf = ts.createSourceFile(fileName, scriptContent, ts.ScriptTarget.Latest, true);
  const decls = new Map<string, ts.Expression>();

  for (const stmt of sf.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (ts.isIdentifier(decl.name) && decl.initializer) {
        decls.set(decl.name.text, decl.initializer);
      }
    }
  }

  return decls;
}

function evaluateExpression(
  expr: ts.Expression,
  decls: Map<string, ts.Expression>,
  assetPaths: Map<string, string>,
  seen: Set<string> = new Set(),
): EvalValue {
  const node = unwrapExpression(expr);

  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  if (ts.isNumericLiteral(node)) {
    return Number(node.text);
  }
  if (node.kind === ts.SyntaxKind.TrueKeyword) {
    return true;
  }
  if (node.kind === ts.SyntaxKind.FalseKeyword) {
    return false;
  }
  if (node.kind === ts.SyntaxKind.UndefinedKeyword || node.kind === ts.SyntaxKind.NullKeyword) {
    return undefined;
  }

  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) {
    const operand = evaluateExpression(node.operand, decls, assetPaths, seen);
    return typeof operand === "number" ? -operand : undefined;
  }

  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken) {
    const operand = evaluateExpression(node.operand, decls, assetPaths, seen);
    return !operand;
  }

  if (ts.isTemplateExpression(node)) {
    let out = node.head.text;
    for (const span of node.templateSpans) {
      const val = evaluateExpression(span.expression, decls, assetPaths, seen);
      if (val !== undefined && typeof val !== "object") {
        out += String(val);
      }
      out += span.literal.text;
    }
    return out;
  }

  if (ts.isBinaryExpression(node)) {
    const left = evaluateExpression(node.left, decls, assetPaths, seen);
    const right = evaluateExpression(node.right, decls, assetPaths, seen);
    switch (node.operatorToken.kind) {
      case ts.SyntaxKind.PlusToken:
        if (typeof left === "string" || typeof right === "string") {
          return `${left ?? ""}${right ?? ""}`;
        }
        if (typeof left === "number" && typeof right === "number") {
          return left + right;
        }
        return undefined;
      case ts.SyntaxKind.EqualsEqualsEqualsToken:
        return left === right;
      case ts.SyntaxKind.ExclamationEqualsEqualsToken:
        return left !== right;
      case ts.SyntaxKind.BarBarToken:
        return left || right;
      case ts.SyntaxKind.QuestionQuestionToken:
        return left ?? right;
      case ts.SyntaxKind.AmpersandAmpersandToken:
        return left && right;
      default:
        return undefined;
    }
  }

  if (ts.isConditionalExpression(node)) {
    const cond = evaluateExpression(node.condition, decls, assetPaths, seen);
    return cond
      ? evaluateExpression(node.whenTrue, decls, assetPaths, seen)
      : evaluateExpression(node.whenFalse, decls, assetPaths, seen);
  }

  if (ts.isIdentifier(node)) {
    if (seen.has(node.text)) {
      return undefined;
    }
    const target = decls.get(node.text);
    if (!target) {
      return undefined;
    }
    const nextSeen = new Set(seen);
    nextSeen.add(node.text);
    return evaluateExpression(target, decls, assetPaths, nextSeen);
  }

  if (ts.isPropertyAccessExpression(node)) {
    const fullText = node.getText();
    const assetMatch = assetPaths.get(fullText);
    if (assetMatch) {
      return assetMatch;
    }
    const obj = evaluateExpression(node.expression, decls, assetPaths, seen);
    if (node.name.text === "value") {
      return obj;
    }
    if (obj && typeof obj === "object" && !Array.isArray(obj)) {
      return obj[node.name.text];
    }
    return undefined;
  }

  if (ts.isCallExpression(node)) {
    const callee = unwrapExpression(node.expression);
    if (ts.isIdentifier(callee) && callee.text === "ref" && node.arguments.length >= 1) {
      return evaluateExpression(node.arguments[0]!, decls, assetPaths, seen);
    }
    if (ts.isIdentifier(callee) && callee.text === "computed" && node.arguments.length >= 1) {
      const fn = unwrapExpression(node.arguments[0]!);
      if (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) {
        if (!ts.isBlock(fn.body)) {
          return evaluateExpression(fn.body, decls, assetPaths, seen);
        }
        for (const stmt of fn.body.statements) {
          if (ts.isReturnStatement(stmt) && stmt.expression) {
            return evaluateExpression(stmt.expression, decls, assetPaths, seen);
          }
        }
      }
    }
    if (ts.isPropertyAccessExpression(callee) && callee.name.text === "join") {
      const arr = evaluateExpression(callee.expression, decls, assetPaths, seen);
      const sepArg = node.arguments[0]
        ? evaluateExpression(node.arguments[0], decls, assetPaths, seen)
        : ",";
      if (Array.isArray(arr)) {
        return arr
          .map((item) => (item === undefined ? "" : String(item)))
          .join(String(sepArg ?? ","));
      }
    }
    return undefined;
  }

  if (ts.isArrayLiteralExpression(node)) {
    const items: EvalValue[] = [];
    for (const el of node.elements) {
      if (ts.isSpreadElement(el)) {
        const spread = evaluateExpression(el.expression, decls, assetPaths, seen);
        if (Array.isArray(spread)) {
          items.push(...spread);
        }
      } else {
        items.push(evaluateExpression(el, decls, assetPaths, seen));
      }
    }
    return items;
  }

  if (ts.isObjectLiteralExpression(node)) {
    const obj: Record<string, EvalValue> = {};
    for (const prop of node.properties) {
      if (ts.isPropertyAssignment(prop)) {
        const key = propertyKeyName(prop.name);
        if (key) {
          obj[key] = evaluateExpression(prop.initializer, decls, assetPaths, seen);
        }
      } else if (ts.isShorthandPropertyAssignment(prop)) {
        const key = prop.name.text;
        obj[key] = evaluateExpression(prop.name, decls, assetPaths, seen);
      }
    }
    return obj;
  }

  return undefined;
}

function evalInlineExpression(
  code: string,
  decls: Map<string, ts.Expression>,
  assetPaths: Map<string, string>,
): EvalValue {
  const sf = ts.createSourceFile("expr.ts", `const __e = (${code});`, ts.ScriptTarget.Latest, true);
  const first = sf.statements[0];
  if (first && ts.isVariableStatement(first)) {
    const init = first.declarationList.declarations[0]?.initializer;
    if (init) {
      return evaluateExpression(init, decls, assetPaths);
    }
  }
  return undefined;
}

function readPropValue(
  el: AstNodeLike,
  propName: string,
  decls: Map<string, ts.Expression>,
  assetPaths: Map<string, string>,
): EvalValue {
  const camelName = propName.replaceAll(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
  for (const prop of el.props ?? []) {
    if (prop.type === 6 && (prop.name === propName || prop.name === camelName)) {
      return prop.value?.content;
    }
    if (prop.type === 7 && prop.name === "bind") {
      const argName = typeof prop.arg?.content === "string" ? prop.arg.content : undefined;
      if (argName === propName || argName === camelName) {
        const expText = typeof prop.exp?.content === "string" ? prop.exp.content : undefined;
        if (expText) {
          return evalInlineExpression(expText, decls, assetPaths);
        }
      }
    }
  }
  return undefined;
}

function asString(value: EvalValue): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function asRowRecords(value: EvalValue): Record<string, string>[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const rows: Record<string, string>[] = [];
  for (const item of value) {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const record: Record<string, string> = {};
      for (const [key, val] of Object.entries(item)) {
        if (val !== undefined && typeof val !== "object") {
          record[key] = String(val);
        }
      }
      rows.push(record);
    }
  }
  return rows;
}

function walkTemplateAst(node: AstNodeLike, visit: (el: AstNodeLike) => void): void {
  visit(node);
  for (const child of node.children ?? []) {
    walkTemplateAst(child, visit);
  }
}

function extractRawText(
  node: AstNodeLike,
  decls: Map<string, ts.Expression>,
  assetPaths: Map<string, string>,
): string {
  if (node.type === 2 && typeof node.content === "string") {
    return node.content;
  }
  if (node.type === 5 && node.content && typeof node.content === "object") {
    const expText = typeof node.content.content === "string" ? node.content.content : undefined;
    if (!expText) return "";
    const evaluated = evalInlineExpression(expText, decls, assetPaths);
    return evaluated !== undefined && typeof evaluated !== "object" ? String(evaluated) : "";
  }
  return (node.children ?? []).map((child) => extractRawText(child, decls, assetPaths)).join("");
}

function extractTextFromAst(
  node: AstNodeLike,
  decls: Map<string, ts.Expression>,
  assetPaths: Map<string, string>,
): string {
  if (node.type === 2 && typeof node.content === "string") {
    return node.content;
  }
  if (node.type === 5 && node.content && typeof node.content === "object") {
    const expText = typeof node.content.content === "string" ? node.content.content : undefined;
    if (!expText) return "";
    const evaluated = evalInlineExpression(expText, decls, assetPaths);
    return evaluated !== undefined && typeof evaluated !== "object" ? String(evaluated) : "";
  }
  if (node.tag === "br") {
    return " ";
  }
  if (node.tag === "code") {
    const inner = (node.children ?? [])
      .map((child) => extractTextFromAst(child, decls, assetPaths))
      .join("");
    const cleaned = normalizeInlineWhitespace(inner);
    return cleaned ? `\`${cleaned}\`` : "";
  }
  if (node.tag === "strong" || node.tag === "b") {
    const inner = (node.children ?? [])
      .map((child) => extractTextFromAst(child, decls, assetPaths))
      .join("");
    const cleaned = normalizeInlineWhitespace(inner);
    return cleaned ? `**${cleaned}**` : "";
  }
  return (node.children ?? [])
    .map((child) => extractTextFromAst(child, decls, assetPaths))
    .join("");
}

function extractHtmlTable(
  tableNode: AstNodeLike,
  decls: Map<string, ts.Expression>,
  assetPaths: Map<string, string>,
): TableData | undefined {
  const headers: string[] = [];
  const rows: string[][] = [];

  walkTemplateAst(tableNode, (el) => {
    if (el.tag !== "tr") return;
    const ths = (el.children ?? []).filter((child) => child.tag === "th");
    const tds = (el.children ?? []).filter((child) => child.tag === "td");
    if (ths.length > 0 && tds.length === 0 && headers.length === 0) {
      headers.push(
        ...ths.map((cell) =>
          normalizeInlineWhitespace(extractTextFromAst(cell, decls, assetPaths)),
        ),
      );
    } else if (tds.length > 0 || ths.length > 0) {
      const cells = (el.children ?? []).filter((child) => child.tag === "th" || child.tag === "td");
      const values = cells.map((cell) =>
        normalizeInlineWhitespace(extractTextFromAst(cell, decls, assetPaths)),
      );
      if (values.some((v) => v.length > 0)) {
        rows.push(values);
      }
    }
  });

  if (headers.length === 0 || rows.length === 0) {
    return undefined;
  }
  return { headers, rows };
}

function parseComponentPages(repoRoot: string): ComponentPageMeta[] {
  const dir = resolve(repoRoot, "apps/showcase/src/pages/components");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".page.ts"))
    .sort();
  const pages: ComponentPageMeta[] = [];

  for (const file of files) {
    const fullPath = resolve(dir, file);
    const source = readFileSync(fullPath, "utf8");
    const sf = ts.createSourceFile(fullPath, source, ts.ScriptTarget.Latest, true);
    let vueFile = "";
    for (const stmt of sf.statements) {
      if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier)) {
        if (stmt.moduleSpecifier.text.endsWith(".vue")) {
          vueFile = resolve(dir, stmt.moduleSpecifier.text);
        }
      }
      if (ts.isExportAssignment(stmt) && ts.isCallExpression(stmt.expression)) {
        const arg = stmt.expression.arguments[0];
        if (!arg) continue;
        const val = evaluateExpression(arg, new Map(), new Map());
        if (val && typeof val === "object" && !Array.isArray(val)) {
          const tier = val.tier;
          if (tier !== 1 && tier !== 2 && tier !== "specialist") continue;
          pages.push({
            slug: String(val.slug ?? ""),
            title: String(val.title ?? ""),
            summary: String(val.summary ?? ""),
            tier,
            subpath: typeof val.subpath === "string" ? val.subpath : undefined,
            category: String(val.category ?? ""),
            order: typeof val.order === "number" ? val.order : 999,
            components: Array.isArray(val.components)
              ? val.components.map((entry) => String((entry as { name?: unknown }).name ?? ""))
              : [],
            vueFile,
          });
        }
      }
    }
  }

  const tierRank = (tier: ComponentPageMeta["tier"]): number => (tier === "specialist" ? 3 : tier);
  return pages.sort(
    (a, b) =>
      tierRank(a.tier) - tierRank(b.tier) || a.order - b.order || a.title.localeCompare(b.title),
  );
}

function parseExamplePages(repoRoot: string): ExamplePageMeta[] {
  const dir = resolve(repoRoot, "apps/showcase/src/pages/examples");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".page.ts"))
    .sort();
  const pages: ExamplePageMeta[] = [];

  for (const file of files) {
    const fullPath = resolve(dir, file);
    const source = readFileSync(fullPath, "utf8");
    const sf = ts.createSourceFile(fullPath, source, ts.ScriptTarget.Latest, true);
    for (const stmt of sf.statements) {
      if (ts.isExportAssignment(stmt) && ts.isCallExpression(stmt.expression)) {
        const arg = stmt.expression.arguments[0];
        if (!arg) continue;
        const val = evaluateExpression(arg, new Map(), new Map());
        if (val && typeof val === "object" && !Array.isArray(val)) {
          pages.push({
            slug: String(val.slug ?? ""),
            title: String(val.title ?? ""),
            summary: String(val.summary ?? ""),
            category: String(val.category ?? ""),
            order: typeof val.order === "number" ? val.order : 999,
            fullPage: Boolean(val.fullPage),
          });
        }
      }
    }
  }

  return pages.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

function extractComponentDoc(
  vueFile: string,
  assetPaths: Map<string, string>,
): ComponentDocContent | undefined {
  const source = readFileSync(vueFile, "utf8");
  const { descriptor } = parseSfc(source, { filename: vueFile });
  const scriptContent = descriptor.scriptSetup?.content ?? descriptor.script?.content ?? "";
  const decls = extractConstExpressions(scriptContent, vueFile);
  const templateAst = descriptor.template?.ast as AstNodeLike | undefined;
  if (!templateAst) {
    return undefined;
  }

  let frameNode: AstNodeLike | undefined;
  const stageNodes: AstNodeLike[] = [];

  walkTemplateAst(templateAst, (el) => {
    if (el.tag === "ComponentDocFrame") {
      frameNode = el;
    } else if (el.tag === "DemoStage") {
      stageNodes.push(el);
    }
  });

  if (!frameNode) {
    return undefined;
  }

  const stages: DemoStageDoc[] = stageNodes.map((stage) => ({
    title: asString(readPropValue(stage, "title", decls, assetPaths)) ?? "Example",
    description: asString(readPropValue(stage, "description", decls, assetPaths)),
    nativeHtml:
      asString(readPropValue(stage, "html-code", decls, assetPaths)) ??
      asString(readPropValue(stage, "native-html", decls, assetPaths)),
    vueCode: asString(readPropValue(stage, "vue-code", decls, assetPaths)),
  }));

  return {
    title: asString(readPropValue(frameNode, "title", decls, assetPaths)) ?? "",
    description: asString(readPropValue(frameNode, "description", decls, assetPaths)) ?? "",
    packagePath: asString(readPropValue(frameNode, "package-path", decls, assetPaths)),
    stages,
    propsApi: asRowRecords(readPropValue(frameNode, "props-api", decls, assetPaths)),
    eventsApi: asRowRecords(readPropValue(frameNode, "events-api", decls, assetPaths)),
    slotsApi: asRowRecords(readPropValue(frameNode, "slots-api", decls, assetPaths)),
    attributesApi: asRowRecords(readPropValue(frameNode, "attributes-api", decls, assetPaths)),
    classesApi: asRowRecords(readPropValue(frameNode, "classes-api", decls, assetPaths)),
  };
}

function renderComponentPageMarkdown(
  meta: ComponentPageMeta,
  doc: ComponentDocContent,
  siteUrl: string,
): string {
  const tierLabel =
    meta.tier === "specialist"
      ? "Specialist"
      : meta.subpath
        ? `Tier 2 (${meta.subpath})`
        : `Tier ${meta.tier} (root)`;
  const packageLine =
    doc.packagePath ??
    (meta.subpath
      ? `@applied-entropy/styles${meta.subpath} · @applied-entropy/core${meta.subpath} · @applied-entropy/web${meta.subpath} · @applied-entropy/vue${meta.subpath}`
      : "@applied-entropy/styles · @applied-entropy/web · @applied-entropy/vue");

  const lines: string[] = [
    `# ${doc.title || meta.title}`,
    "",
    `> ${doc.description || meta.summary}`,
    "",
    `- **Tier:** ${tierLabel}`,
    `- **Category:** ${meta.category}`,
    `- **Packages:** \`${packageLine}\``,
    `- **Interactive Showcase:** ${siteUrl}#/components/${meta.slug}`,
    "",
  ];

  if (doc.stages.length > 0) {
    lines.push("## Examples", "");
    for (const stage of doc.stages) {
      lines.push(`### ${stage.title}`, "");
      if (stage.description) {
        lines.push(stage.description, "");
      }
      if (stage.nativeHtml) {
        lines.push("#### Native Helpers (HTML)", "", "```html", stage.nativeHtml.trim(), "```", "");
      }
      if (stage.vueCode) {
        lines.push("#### Vue Components", "", "```vue", stage.vueCode.trim(), "```", "");
      }
    }
  }

  const hasApi =
    doc.propsApi.length > 0 ||
    doc.eventsApi.length > 0 ||
    doc.slotsApi.length > 0 ||
    doc.attributesApi.length > 0 ||
    doc.classesApi.length > 0;

  if (hasApi) {
    lines.push("## API reference", "");
    if (doc.propsApi.length > 0) {
      lines.push(
        "### Props",
        "",
        renderMarkdownTable(
          ["Prop", "Type", "Default", "Description"],
          doc.propsApi.map((row) => [
            `\`${row.name ?? ""}\``,
            `\`${row.type ?? ""}\``,
            row.default ? `\`${row.default}\`` : "Required",
            row.description ?? "",
          ]),
        ),
        "",
      );
    }
    if (doc.eventsApi.length > 0) {
      lines.push(
        "### Events",
        "",
        renderMarkdownTable(
          ["Event", "Payload", "Description"],
          doc.eventsApi.map((row) => [
            `\`${row.name ?? ""}\``,
            row.payload ? `\`${row.payload}\`` : "None",
            row.description ?? "",
          ]),
        ),
        "",
      );
    }
    if (doc.slotsApi.length > 0) {
      lines.push(
        "### Slots",
        "",
        renderMarkdownTable(
          ["Slot", "Slot props", "Description"],
          doc.slotsApi.map((row) => [
            `\`${row.name ?? ""}\``,
            row.props ? `\`${row.props}\`` : "None",
            row.description ?? "",
          ]),
        ),
        "",
      );
    }
    if (doc.attributesApi.length > 0) {
      lines.push(
        "### `data-ae-*` Attributes",
        "",
        renderMarkdownTable(
          ["Attribute", "Values", "Description"],
          doc.attributesApi.map((row) => [
            `\`${row.attribute ?? ""}\``,
            row.values ? `\`${row.values}\`` : "Boolean",
            row.description ?? "",
          ]),
        ),
        "",
      );
    }
    if (doc.classesApi.length > 0) {
      lines.push(
        "### CSS Classes",
        "",
        renderMarkdownTable(
          ["Class", "Description"],
          doc.classesApi.map((row) => [`\`${row.className ?? ""}\``, row.description ?? ""]),
        ),
        "",
      );
    }
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

function renderTvReferenceMarkdown(
  meta: ComponentPageMeta,
  assetPaths: Map<string, string>,
  siteUrl: string,
): string {
  const source = readFileSync(meta.vueFile, "utf8");
  const { descriptor } = parseSfc(source, { filename: meta.vueFile });
  const scriptContent = descriptor.scriptSetup?.content ?? "";
  const decls = extractConstExpressions(scriptContent, meta.vueFile);
  const templateAst = descriptor.template?.ast as AstNodeLike | undefined;

  const quickStartJs = asString(evalInlineExpression("quickStartSnippet", decls, assetPaths));
  const quickStartHtml = asString(evalInlineExpression("quickStartHtml", decls, assetPaths));
  const tvExamples = asRowRecords(evalInlineExpression("tvExampleLinks", decls, assetPaths));

  const lines: string[] = [
    `# ${meta.title}`,
    "",
    `> ${meta.summary}`,
    "",
    "- **Tier:** Specialist (`@applied-entropy/tv`, workspace package)",
    `- **Interactive Showcase:** ${siteUrl}#/components/${meta.slug}`,
    "",
  ];

  if (quickStartJs || quickStartHtml) {
    lines.push("## Start here", "");
    if (quickStartJs) {
      lines.push("```ts", quickStartJs.trim(), "```", "");
    }
    if (quickStartHtml) {
      lines.push("```html", quickStartHtml.trim(), "```", "");
    }
  }

  if (templateAst) {
    walkTemplateAst(templateAst, (el) => {
      if (el.tag !== "section") return;
      const heading = (el.children ?? []).find((child) => child.tag === "h2");
      const headingText = heading
        ? normalizeInlineWhitespace(extractTextFromAst(heading, decls, assetPaths))
        : "";
      if (
        !headingText ||
        headingText === "Start here" ||
        headingText === "Interactive TV screen examples"
      ) {
        return;
      }
      lines.push(`## ${headingText}`, "");
      for (const child of el.children ?? []) {
        if (child.tag === "p") {
          const text = normalizeInlineWhitespace(extractTextFromAst(child, decls, assetPaths));
          if (text) lines.push(text, "");
        } else if (child.tag === "div") {
          const tableNode = (child.children ?? []).find((nested) => nested.tag === "table");
          if (tableNode) {
            const table = extractHtmlTable(tableNode, decls, assetPaths);
            if (table) {
              lines.push(renderMarkdownTable(table.headers, table.rows), "");
            }
          }
        }
      }
    });
  }

  if (tvExamples.length > 0) {
    lines.push("## Interactive TV screen examples", "");
    for (const ex of tvExamples) {
      lines.push(`- [${ex.title}](${siteUrl}#/examples/${ex.slug}): ${ex.summary}`);
    }
    lines.push("");
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

function extractSectionsMarkdown(
  vueFile: string,
  title: string,
  lead: string,
  showcasePath: string,
  assetPaths: Map<string, string>,
  siteUrl: string,
): string {
  const source = readFileSync(vueFile, "utf8");
  const { descriptor } = parseSfc(source, { filename: vueFile });
  const scriptContent = descriptor.scriptSetup?.content ?? "";
  const decls = extractConstExpressions(scriptContent, vueFile);
  const templateAst = descriptor.template?.ast as AstNodeLike | undefined;

  const lines: string[] = [
    `# ${title}`,
    "",
    `> ${lead}`,
    "",
    `- **Interactive Showcase:** ${siteUrl}#${showcasePath}`,
    "",
  ];

  if (!templateAst) {
    return `${lines.join("\n").trimEnd()}\n`;
  }

  const emittedHeadings = new Set<string>();

  walkTemplateAst(templateAst, (el) => {
    if (el.tag !== "section") return;
    const h2 = (el.children ?? []).find((child) => child.tag === "h2");
    const headingText = h2
      ? normalizeInlineWhitespace(extractTextFromAst(h2, decls, assetPaths))
      : "";
    if (!headingText || emittedHeadings.has(headingText)) return;
    emittedHeadings.add(headingText);
    lines.push(`## ${headingText}`, "");

    for (const child of el.children ?? []) {
      if (child.tag === "h3") {
        const h3Text = normalizeInlineWhitespace(extractTextFromAst(child, decls, assetPaths));
        if (h3Text) lines.push(`### ${h3Text}`, "");
      } else if (child.tag === "p") {
        const text = normalizeInlineWhitespace(extractTextFromAst(child, decls, assetPaths));
        if (text) lines.push(text, "");
      } else if (child.tag === "ul" || child.tag === "ol") {
        for (const li of child.children ?? []) {
          if (li.tag !== "li") continue;
          const liText = normalizeInlineWhitespace(extractTextFromAst(li, decls, assetPaths));
          if (liText) lines.push(`- ${liText}`);
        }
        lines.push("");
      } else if (child.tag === "pre") {
        const codeText = extractRawText(child, decls, assetPaths).trim();
        if (codeText) {
          lines.push("```html", codeText, "```", "");
        }
      } else if (child.tag === "div") {
        const tableNode = (child.children ?? []).find((nested) => nested.tag === "table");
        if (tableNode) {
          const table = extractHtmlTable(tableNode, decls, assetPaths);
          if (table) {
            lines.push(renderMarkdownTable(table.headers, table.rows), "");
          }
        }
      }
    }
  });

  return `${lines.join("\n").trimEnd()}\n`;
}

function renderFoundationsMarkdown(repoRoot: string, siteUrl: string): string {
  const tokensCss = readFileSync(resolve(repoRoot, "packages/styles/src/tokens.css"), "utf8");
  const iconManifest = JSON.parse(
    readFileSync(resolve(repoRoot, "tooling/icons/manifest.json"), "utf8"),
  ) as { icons: string[] };

  const lines: string[] = [
    "# Foundations: Tokens, Typography, Spacing, and Icons",
    "",
    "> Live CSS custom properties (`--ae-*`), light/dark semantic tokens, spacing and type scales, and the complete typed `AeIconName` catalogue from `@applied-entropy/styles` and `@applied-entropy/core`.",
    "",
    `- **Interactive Showcase:** ${siteUrl}#/foundations`,
    "- **Source tokens:** `packages/styles/src/tokens.css`",
    `- **Icon count:** ${iconManifest.icons.length}`,
    "",
    "## CSS Custom Properties (`packages/styles/src/tokens.css`)",
    "",
    "```css",
    tokensCss.trim(),
    "```",
    "",
    "## Typed Icon Catalogue (`AeIconName`)",
    "",
    'Use `.ae-i.ae-i-<name>` in **Native Helpers** or `<AeIcon name="<name>" />` in **Vue Components**.',
    "",
    iconManifest.icons.map((icon) => `\`${icon}\``).join(", "),
    "",
  ];

  return `${lines.join("\n").trimEnd()}\n`;
}

function renderPlatformKitsMarkdown(
  repoRoot: string,
  assetPaths: Map<string, string>,
  siteUrl: string,
): string {
  const vueFile = resolve(repoRoot, "apps/showcase/src/pages/PlatformKitsPage.vue");
  const source = readFileSync(vueFile, "utf8");
  const { descriptor } = parseSfc(source, { filename: vueFile });
  const decls = extractConstExpressions(descriptor.scriptSetup?.content ?? "", vueFile);

  const starterKits = asRowRecords(evalInlineExpression("starterKits", decls, assetPaths));
  const fontRows = asRowRecords(evalInlineExpression("fontInstallRows", decls, assetPaths));

  const lines: string[] = [
    "# Platform Kits",
    "",
    "> Non-web **Platform Kits** for native desktop, mobile, television, and stream graphics. The OS owns the frame; the brand owns the content.",
    "",
    `- **Interactive Showcase:** ${siteUrl}#/platform-kits`,
    "",
    "## Rules",
    "",
    "- Use the OS's own window buttons, menu bar, and taskbar; never draw fake window chrome.",
    "- Place the 3px spectrum rule across the top edge of windows and phones; never put the spectrum behind text.",
    "- Mark active sidebar items with a 2px cyan line, 600 weight, and cyan icon (never a filled tint).",
    "- Follow system light/dark appearance and map native tokens to `--ae-*` semantics.",
    "- About windows use a 320px width with an always-Ink top band holding the 64px reversed flask, Display 740 app name, tabular version, and 3px spectrum rule.",
    "- App icons sit on `brand/assets/app-icon-plate.svg` (Slate-to-Ink squircle + bottom spectrum layers + one white Tabler outline glyph); never reuse the studio `app-icon.svg` for individual apps.",
    "- Tray icons use monochrome `brand/assets/tray-template.svg` on macOS/GNOME and `mark-small.svg` / `mark-small-reversed.svg` on Windows/KDE.",
    "",
    "## Starter kits",
    "",
    renderMarkdownTable(
      ["Toolkit", "Platforms", "Folder", "Contents"],
      starterKits.map((row) => [
        `**${row.toolkit ?? ""}**`,
        row.platforms ?? "",
        `\`${row.folder ?? ""}\``,
        row.contents ?? "",
      ]),
    ),
    "",
    "## Installing the fonts",
    "",
    "Canonical Red Hat Display, Text, and Mono variable `.ttf` files live in `brand/fonts/` (OFL).",
    "",
    renderMarkdownTable(
      ["Platform", "How to bundle"],
      fontRows.map((row) => [`**${row.platform ?? ""}**`, row.how ?? ""]),
    ),
    "",
    "## TV (10-foot) and Broadcast",
    "",
    "- **TV (10-foot):** Workspace package `@applied-entropy/tv` (`packages/tv`); native kits in `platforms/compose-tv/` and `platforms/tv-web/`. Always-dark 1920 x 1080 scaled stage, 96 x 54 safe area, spatial remote focus, drifting waves, cross bar, shelves, music, video, and device-code sign-in.",
    "- **Broadcast:** Workspace package `@applied-entropy/broadcast` (`packages/broadcast`). Passive 1920 x 1080 NodeCG stream graphics (title cards, schedules, holding frames, lower thirds, and end credits).",
    "",
  ];

  return `${lines.join("\n").trimEnd()}\n`;
}

function renderExamplesMarkdown(examples: readonly ExamplePageMeta[], siteUrl: string): string {
  const categoryOrder = [
    {
      name: "Apps",
      description:
        "Full application screens spanning sidebar, navbar, and app-frame shells with live state.",
    },
    {
      name: "Sign in and account",
      description: "Standalone authentication, recovery, and verification screens.",
    },
    {
      name: "Marketing and error pages",
      description: "Brand landing layouts, pricing tiers, and HTTP/maintenance status screens.",
    },
    {
      name: "TV and Broadcast",
      description:
        "Specialist 1920 x 1080 10-foot TV screens (`@applied-entropy/tv`) and NodeCG stream graphics (`@applied-entropy/broadcast`).",
    },
  ];

  const lines: string[] = [
    "# Showcase Examples",
    "",
    "> Full-page application screens, authentication flows, marketing pages, error screens, and 10-foot TV layouts built with Applied Entropy packages.",
    "",
    `- **Interactive Showcase:** ${siteUrl}#/examples`,
    `- **Total live examples:** ${examples.length}`,
    "",
  ];

  for (const cat of categoryOrder) {
    const items = examples.filter((ex) => ex.category === cat.name);
    if (items.length === 0) continue;
    lines.push(`## ${cat.name}`, "", cat.description, "");
    for (const ex of items) {
      lines.push(`- [${ex.title}](${siteUrl}#/examples/${ex.slug}): ${ex.summary}`);
    }
    lines.push("");
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

export function generateLlmCorpus(
  repoRoot: string,
  siteUrlInput: string = process.env.AE_SHOWCASE_URL ?? DEFAULT_SHOWCASE_SITE_URL,
): GeneratedLlmCorpus {
  const siteUrl = normalizeSiteUrl(siteUrlInput);
  const assetPaths = buildBrandAssetPathMap(repoRoot);
  const components = parseComponentPages(repoRoot);
  const examples = parseExamplePages(repoRoot);

  const files = new Map<string, string>();

  const designMd = readFileSync(resolve(repoRoot, "DESIGN.md"), "utf8");
  const glossaryMd = readFileSync(resolve(repoRoot, "GLOSSARY.md"), "utf8");
  const migrationMd = readFileSync(resolve(repoRoot, "docs/migration-1.0.md"), "utf8");

  files.set("llms/design.md", designMd);
  files.set("llms/glossary.md", glossaryMd);
  files.set("llms/migration-1.0.md", migrationMd);

  const packageSpecs = [
    {
      slug: "styles",
      name: "@applied-entropy/styles",
      summary:
        "Core Styles: layered CSS tokens, Tier 1/2 components, self-hosted .woff2 fonts, and Tabler CSS-mask icons.",
    },
    {
      slug: "core",
      name: "@applied-entropy/core",
      summary:
        "Headless Core: zero-dependency TypeScript logic and shared types for charts, calendars, focus, and positioning.",
    },
    {
      slug: "web",
      name: "@applied-entropy/web",
      summary:
        "Native Helpers: HTML-first progressive enhancement (init, observe), factories, theme-init, and zero-build IIFE bundle.",
    },
    {
      slug: "vue",
      name: "@applied-entropy/vue",
      summary:
        "Vue Components: self-contained Vue 3.5+ components (Ae*) and composables (use*) with zero dependency on @applied-entropy/web.",
    },
  ] as const;

  for (const pkg of packageSpecs) {
    const readme = readFileSync(resolve(repoRoot, "packages", pkg.slug, "README.md"), "utf8");
    files.set(`llms/packages/${pkg.slug}.md`, readme);
  }

  const brandBoardMd = extractSectionsMarkdown(
    resolve(repoRoot, "apps/showcase/src/pages/BrandBoardPage.vue"),
    "Brand Board",
    "Applied Entropy visual identity: marks, lockups, spectrum, colour palette, typography, and ready-made SVG/PNG assets.",
    "/brand-board",
    assetPaths,
    siteUrl,
  );
  const guidelinesMd = extractSectionsMarkdown(
    resolve(repoRoot, "apps/showcase/src/pages/BrandGuidelinesPage.vue"),
    "Brand Guidelines",
    "How to use the Applied Entropy mark, clear space, misuse rules, footers, colour, typography, voice and tone, and applications.",
    "/guidelines",
    assetPaths,
    siteUrl,
  );
  const foundationsMd = renderFoundationsMarkdown(repoRoot, siteUrl);
  const platformKitsMd = renderPlatformKitsMarkdown(repoRoot, assetPaths, siteUrl);
  const examplesMd = renderExamplesMarkdown(examples, siteUrl);

  files.set("llms/brand-board.md", brandBoardMd);
  files.set("llms/guidelines.md", guidelinesMd);
  files.set("llms/foundations.md", foundationsMd);
  files.set("llms/platform-kits.md", platformKitsMd);
  files.set("llms/examples.md", examplesMd);

  const componentDocs: Array<{ meta: ComponentPageMeta; relPath: string; markdown: string }> = [];
  for (const meta of components) {
    const relPath = `llms/components/${meta.slug}.md`;
    const doc = extractComponentDoc(meta.vueFile, assetPaths);
    const markdown = doc
      ? renderComponentPageMarkdown(meta, doc, siteUrl)
      : renderTvReferenceMarkdown(meta, assetPaths, siteUrl);
    files.set(relPath, markdown);
    componentDocs.push({ meta, relPath, markdown });
  }

  const tier1 = componentDocs.filter((c) => c.meta.tier === 1);
  const tier2 = componentDocs.filter((c) => c.meta.tier === 2);
  const specialist = componentDocs.filter((c) => c.meta.tier === "specialist");

  const link = (relPath: string): string => `${siteUrl}${relPath}`;
  // Mirrors toAnchor() in apps/showcase/src/registry/components.ts: one Showcase page per component.
  const componentSlug = (name: string): string =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const contains = (meta: ComponentPageMeta): string =>
    meta.components.length > 0
      ? ` Components: ${meta.components.map((name) => `${name} (\`#/components/${componentSlug(name)}\`)`).join(", ")}.`
      : "";

  const llmsTxtLines: string[] = [
    "# Applied Entropy Design System",
    "",
    "> The Applied Entropy **Design System** and web UI libraries (**Core Styles**, **Headless Core**, **Native Helpers**, **Vue Components**, **Showcase**, and **Platform Kits**). Install `@applied-entropy/styles` alongside `@applied-entropy/vue` (Vue 3.5+) or `@applied-entropy/web` (framework-free HTML).",
    "",
    `Interactive site: ${siteUrl}`,
    "Repository: https://github.com/applied-chaos/branding",
    "",
    "## Start Here",
    "",
    `- [Full documentation (single file)](${link("llms-full.txt")}): Complete concatenated Markdown corpus of the entire Design System, packages, foundations, all ${components.length} component references, and ${examples.length} examples.`,
    `- [Design System specification](${link("llms/design.md")}): Canonical tokens, layout rules, component standards, and interaction specification (\`DESIGN.md\`).`,
    `- [Glossary](${link("llms/glossary.md")}): Canonical project vocabulary (\`GLOSSARY.md\`).`,
    `- [1.0 migration and installation guide](${link("llms/migration-1.0.md")}): Installation paths, selective CSS imports, Tier 2 subpaths, and zero-build drop-in usage.`,
    "",
    "## Packages",
    "",
    ...packageSpecs.map(
      (pkg) => `- [${pkg.name}](${link(`llms/packages/${pkg.slug}.md`)}): ${pkg.summary}`,
    ),
    "",
    "## Brand, Foundations, and Platform Kits",
    "",
    `- [Brand Board](${link("llms/brand-board.md")}): Marks, lockups, colour swatches, typography, and SVG/PNG assets.`,
    `- [Brand Guidelines](${link("llms/guidelines.md")}): Logo clear space, misuse rules, footers, voice and tone, and applications.`,
    `- [Foundations](${link("llms/foundations.md")}): All \`--ae-*\` CSS tokens (light and dark) and the complete typed \`AeIconName\` icon list.`,
    `- [Platform Kits](${link("llms/platform-kits.md")}): Native desktop, mobile, tray, starter kits, font bundling, and TV/Broadcast overview.`,
    `- [Examples](${link("llms/examples.md")}): Index of all ${examples.length} full-page Showcase examples.`,
    "",
    "## Components (Tier 1 · Core App UI)",
    "",
    ...tier1.map(
      (c) => `- [${c.meta.title}](${link(c.relPath)}): ${c.meta.summary}${contains(c.meta)}`,
    ),
    "",
    "## Components (Tier 2 · Subpaths)",
    "",
    ...tier2.map(
      (c) =>
        `- [${c.meta.title} (${c.meta.subpath ?? "Tier 2"})](${link(c.relPath)}): ${c.meta.summary}${contains(c.meta)}`,
    ),
    "",
    "## Specialist",
    "",
    ...specialist.map((c) => `- [${c.meta.title}](${link(c.relPath)}): ${c.meta.summary}`),
    "",
  ];

  const llmsTxt = `${llmsTxtLines.join("\n").trimEnd()}\n`;
  files.set("llms.txt", llmsTxt);

  const fullParts: string[] = [
    "# Applied Entropy Design System: Full LLM Reference",
    "",
    `Source: ${siteUrl} | Repository: https://github.com/applied-chaos/branding`,
    "",
    "---",
    "",
    glossaryMd.trim(),
    "",
    "---",
    "",
    designMd.trim(),
    "",
    "---",
    "",
    migrationMd.trim(),
    "",
    ...packageSpecs.flatMap((pkg) => [
      "---",
      "",
      files.get(`llms/packages/${pkg.slug}.md`)!.trim(),
      "",
    ]),
    "---",
    "",
    foundationsMd.trim(),
    "",
    "---",
    "",
    platformKitsMd.trim(),
    "",
    "---",
    "",
    examplesMd.trim(),
    "",
    ...componentDocs.flatMap((c) => ["---", "", c.markdown.trim(), ""]),
  ];

  files.set("llms-full.txt", `${fullParts.join("\n").trimEnd()}\n`);

  return {
    files,
    componentCount: components.length,
    exampleCount: examples.length,
  };
}

export function writeLlmCorpusToDir(
  repoRoot: string,
  outDir: string,
  siteUrlInput?: string,
): GeneratedLlmCorpus {
  const corpus = generateLlmCorpus(repoRoot, siteUrlInput);
  for (const [relPath, content] of corpus.files.entries()) {
    const absPath = resolve(outDir, relPath);
    mkdirSync(dirname(absPath), { recursive: true });
    writeFileSync(absPath, content, "utf8");
  }
  return corpus;
}

if (
  process.argv[1] &&
  relative(resolve(process.argv[1]), resolve(import.meta.dirname, "generate-llms.ts")) === ""
) {
  const repoRoot = resolve(import.meta.dirname, "../..");
  const outDir = resolve(repoRoot, process.argv[2] ?? "apps/showcase/dist");
  const result = writeLlmCorpusToDir(repoRoot, outDir);
  console.log(
    `Generated ${result.files.size} LLM documentation files (${result.componentCount} components, ${result.exampleCount} examples) in ${outDir}`,
  );
}
