# WinUI 3

Not compiled here (no Windows toolchain); the XAML is checked as well-formed XML only.

1. Copy `AppliedEntropy.xaml` into the project and merge it in `App.xaml`:

```xml
<Application.Resources>
  <ResourceDictionary>
    <ResourceDictionary.MergedDictionaries>
      <XamlControlsResources />
      <ResourceDictionary Source="AppliedEntropy.xaml" />
    </ResourceDictionary.MergedDictionaries>
  </ResourceDictionary>
</Application.Resources>
```

2. Add the Red Hat TTFs from `brand/fonts/` to `Fonts/` (Content, copy always).
3. Native frame, brand content: system caption buttons stay; content runs under the title bar.

```csharp
ExtendsContentIntoTitleBar = true;
SetTitleBar(TitleBarRow); // toolbar row in the title band, clear of the caption buttons
```

4. 3px spectrum rule across the very top edge (first row of the root grid):

```xml
<Rectangle Height="3" VerticalAlignment="Top" Fill="{StaticResource AESpectrumBrush}" Canvas.ZIndex="10" IsHitTestVisible="False" />
```

Sidebar: `NavigationView` pane background `AEPanelSunkenBrush`, small flask (22px `mark-small.svg`) and app name (`AEDisplayFont`, ExtraBold, 16) at its top. About is a custom 320px non-resizable window (ink `#0B0D17` band with `mark-reversed.svg`, name at SemiBold, spectrum rule, panel), opened from the overflow button.
