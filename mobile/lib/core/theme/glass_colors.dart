import 'package:flutter/material.dart';

/// Design tokens for Apple iOS 26 OLED Pitch-Dark Liquid Glass
class GlassColors {
  GlassColors._();

  // ── Ambient Lighting on Pure Black ──
  static const Color meshDarkBase = Color(0xFF000000);
  static const Color meshSapphire = Color(0xFF1E3A8A);
  static const Color meshElectricBlue = Color(0xFF1D4ED8);
  static const Color meshIndigo = Color(0xFF312E81);
  static const Color meshIcySlate = Color(0xFF030712);

  static const List<Color> meshGradientColors = [
    meshDarkBase,
    meshSapphire,
    meshElectricBlue,
    meshIndigo,
    meshIcySlate,
  ];

  // ── OLED Obsidian Glass Surfaces ──
  static const Color glassBackground = Color(0x0FFFFFFF); // 6% white
  static const Color glassBackgroundElevated = Color(0x1AFFFFFF); // 10% white
  static const Color glassBackgroundHeavy = Color(0xF2030509); // 95% pitch dark for bottom bar

  // ── Specular 3D Reflection Borders ──
  static const Color glassBorderLight = Color(0x59FFFFFF); // 35% white
  static const Color glassBorderMedium = Color(0x2EFFFFFF); // 18% white
  static const Color glassBorderSubtle = Color(0x14FFFFFF); // 8% white

  // ── Deep 3D Shadows ──
  static const Color glassShadow = Color(0xE6000000);
  static const Color glassShadowDeep = Color(0xFF000000);
  static const Color glassCausticGlow = Color(0x1F2563EB);

  // ── Blur Settings ──
  static const double blurSigmaLight = 20.0;
  static const double blurSigmaMedium = 35.0;
  static const double blurSigmaHeavy = 50.0;

  // ── Border Radius (Apple Squircles) ──
  static const double radiusSmall = 14.0;
  static const double radiusMedium = 26.0;
  static const double radiusLarge = 32.0;
  static const double radiusXLarge = 44.0;

  static BoxDecoration glassDecoration({
    double borderRadius = radiusMedium,
    Color background = glassBackground,
    Color border = glassBorderMedium,
    double borderWidth = 1.2,
  }) {
    return BoxDecoration(
      color: background,
      borderRadius: BorderRadius.circular(borderRadius),
      border: Border.all(color: border, width: borderWidth),
      boxShadow: const [
        BoxShadow(
          color: glassShadow,
          blurRadius: 40,
          offset: Offset(0, 18),
          spreadRadius: -4,
        ),
        BoxShadow(
          color: glassCausticGlow,
          blurRadius: 25,
          offset: Offset(0, 4),
          spreadRadius: 0,
        ),
      ],
    );
  }
}
