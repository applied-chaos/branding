import SwiftUI
#if os(macOS)
import AppKit
#else
import UIKit
#endif

extension Color {
    init(hex: UInt32, opacity: Double = 1) {
        self.init(.sRGB, red: Double(hex >> 16 & 0xFF) / 255, green: Double(hex >> 8 & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: opacity)
    }

    static func appearanceAdaptive(light: Color, dark: Color) -> Color {
        #if os(macOS)
        Color(nsColor: NSColor(name: nil) { $0.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? NSColor(dark) : NSColor(light) })
        #else
        Color(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(dark) : UIColor(light) })
        #endif
    }
}

enum AE {
    static let ink = Color(hex: 0x0B0D17)
    static let cyan = Color(hex: 0x06B6D4)

    static let bg = Color.appearanceAdaptive(light: Color(hex: 0xF6F7F9), dark: ink)
    static let fg = Color.appearanceAdaptive(light: ink, dark: Color(hex: 0xEEF1F6))
    static let muted = Color.appearanceAdaptive(light: Color(hex: 0x5B6072), dark: Color(hex: 0x8E94A6))
    static let border = Color.appearanceAdaptive(light: Color(hex: 0x0B0D17, opacity: 0.08), dark: Color(hex: 0xFFFFFF, opacity: 0.07))
    static let panel = Color.appearanceAdaptive(light: .white, dark: Color(hex: 0x11141F))
    static let panelSunken = Color.appearanceAdaptive(light: Color(hex: 0xEFF1F4), dark: Color(hex: 0x0E1019))
    static let accent = Color.appearanceAdaptive(light: cyan, dark: Color(hex: 0x22D3EE))
    static let link = Color.appearanceAdaptive(light: Color(hex: 0x0E7490), dark: Color(hex: 0x67E8F9))
    static let selected = Color.appearanceAdaptive(light: Color(hex: 0x06B6D4, opacity: 0.1), dark: Color(hex: 0x22D3EE, opacity: 0.12))
    static let success = Color.appearanceAdaptive(light: Color(hex: 0x15803D), dark: Color(hex: 0x4ADE80))
    static let warning = Color.appearanceAdaptive(light: Color(hex: 0xB45309), dark: Color(hex: 0xFBBF24))
    static let danger = Color.appearanceAdaptive(light: Color(hex: 0xB91C1C), dark: Color(hex: 0xF87171))

    static let spectrum: [Gradient.Stop] = [
        (0xC21CF0, 0), (0xFF2D8A, 0.14), (0xFF5A2D, 0.28), (0xFF9A00, 0.40), (0xFFE000, 0.50),
        (0x3EE05A, 0.62), (0x00C8FF, 0.76), (0x3D5AFE, 0.90), (0x8E2DE2, 1),
    ].map { Gradient.Stop(color: Color(hex: $0.0), location: $0.1) }
}

extension Font {
    static func display(_ size: CGFloat, _ weight: Weight = .heavy) -> Font { .custom("Red Hat Display", size: size).weight(weight) }
    static func text(_ size: CGFloat, _ weight: Weight = .regular) -> Font { .custom("Red Hat Text", size: size).weight(weight) }
    static func display(_ size: CGFloat, wght: CGFloat) -> Font {
        let wghtAxis = 0x7767_6874
        let descriptor = CTFontDescriptorCreateWithAttributes([
            kCTFontFamilyNameAttribute: "Red Hat Display",
            kCTFontVariationAttribute: [wghtAxis: wght],
        ] as CFDictionary)
        return Font(CTFontCreateWithFontDescriptor(descriptor, size, nil))
    }
    static func mono(_ size: CGFloat) -> Font { .custom("Red Hat Mono", size: size).weight(.medium) }
}

struct SpectrumRule: View {
    var body: some View {
        LinearGradient(stops: AE.spectrum, startPoint: .leading, endPoint: .trailing).frame(height: 3)
    }
}

extension View {
    func spectrumTopEdge() -> some View {
        overlay(alignment: .top) { SpectrumRule().ignoresSafeArea(edges: .top).allowsHitTesting(false) }
    }
}

struct SidebarBrand: View {
    let name: String
    var body: some View {
        HStack(spacing: 8) {
            Image("MarkSmall").resizable().scaledToFit().frame(width: 22, height: 22)
            Text(name).font(.display(16)).tracking(-0.3).foregroundStyle(AE.fg)
        }
    }
}

struct AboutLinkItem: Identifiable {
    let id = UUID()
    let label: String
    let url: URL
}

struct AboutView: View {
    let name: String
    let summary: String
    let links: [AboutLinkItem]
    var disclaimer: String?

    private var version: String {
        let info = Bundle.main.infoDictionary
        return "Version \(info?["CFBundleShortVersionString"] as? String ?? "0") (\(info?["CFBundleVersion"] as? String ?? "0"))"
    }

    var body: some View {
        VStack(spacing: 0) {
            VStack(spacing: 0) {
                Image("MarkReversed").resizable().scaledToFit().frame(width: 64, height: 77)
                Text(name).font(.display(24, wght: 740)).tracking(-0.6).foregroundStyle(.white).padding(.top, 16)
                Text(version).font(.text(13)).monospacedDigit().foregroundStyle(Color(hex: 0x8E94A6)).padding(.top, 6)
            }
            .padding(.horizontal, 24).padding(.vertical, 28)
            .frame(maxWidth: .infinity)
            .background(AE.ink.ignoresSafeArea(edges: .top))
            SpectrumRule()
            VStack(spacing: 10) {
                Text(summary).font(.text(13)).foregroundStyle(AE.fg).fixedSize(horizontal: false, vertical: true)
                VStack(spacing: 2) {
                    Link("An Applied Entropy project", destination: URL(string: "https://appliedentropy.dev")!)
                    ForEach(links) { Link($0.label, destination: $0.url) }
                }
                .font(.text(12)).tint(AE.link)
                if let disclaimer { Text(disclaimer).font(.text(12)).foregroundStyle(AE.muted) }
            }
            .multilineTextAlignment(.center)
            .padding(.horizontal, 28).padding(.vertical, 24)
        }
        .frame(width: 320)
        .background(AE.bg)
    }
}
