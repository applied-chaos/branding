# SwiftUI (macOS and iOS)

Copy `AppliedEntropy.swift` into the target. Add image assets `MarkSmall` (`brand/assets/mark-small.svg`) and `MarkReversed` (`brand/assets/mark-reversed.svg`) to the asset catalogue (preserve vector data). Bundle the Red Hat TTFs from `brand/fonts/` (see `../README.md`).

Typechecked for macOS only; the iOS branch is unverified here.

## Scenes (macOS)

```swift
@main
struct MyApp: App {
    @Environment(\.openWindow) private var openWindow

    var body: some Scene {
        WindowGroup {
            NavigationSplitView {
                List { /* items */ }
                    .safeAreaInset(edge: .top) { SidebarBrand(name: "My App").padding() }
                    .background(AE.panelSunken)
            } detail: { DetailView() }
            .tint(AE.accent)
            .spectrumTopEdge()
        }
        .windowStyle(.hiddenTitleBar) // content under the native title bar; buttons stay native
        .commands {
            CommandGroup(replacing: .appInfo) {
                Button("About My App") { openWindow(id: "about") }
                Button("Check for Updates…") { /* updater */ }
            }
        }

        Window("About My App", id: "about") {
            AboutView(name: "My App", summary: "One-line description.",
                      links: [.init(label: "Licence · Source", url: URL(string: "https://example.com")!)])
        }
        .windowResizability(.contentSize)
        .windowStyle(.hiddenTitleBar)

        Settings {
            NavigationSplitView {
                List { /* panes */ }
            } detail: {
                Form { Section("Group") { Toggle("Option", isOn: .constant(true)) } }
                    .formStyle(.grouped)
            }
            .tint(AE.accent)
        }
    }
}
```

Settings changes apply instantly: no Save button. Phones: use `.spectrumTopEdge()` on the root view, a 28pt `.display(28)` large title, and `AboutView` as the last Settings row (drop the fixed 320 width).
