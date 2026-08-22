import 'package:flutter/material.dart';

/// Apple iOS 26 OLED Pitch-Dark Liquid Glass color palette
class AppColors {
  AppColors._();

  // ── Pure OLED Black Backgrounds ──
  static const Color background = Color(0xFF000000);
  static const Color backgroundGradientStart = Color(0xFF04070D);
  static const Color backgroundGradientEnd = Color(0xFF000000);

  // ── Obsidian Translucent Glass Surfaces ──
  static const Color surface = Color(0x0FFFFFFF); // 6% white
  static const Color surfaceElevated = Color(0x1AFFFFFF); // 10% white
  static const Color surfaceCard = Color(0x14FFFFFF); // 8% white
  static const Color surfaceSolid = Color(0xFF060910);
  static const Color cardBackground = Color(0xFF0A0C10);
  static const Color error = Color(0xFFF87171);

  // ── Electric Sapphire Accents ──
  static const Color primary = Color(0xFF2563EB);
  static const Color primaryLight = Color(0xFF60A5FA);
  static const Color primaryDark = Color(0xFF1D4ED8);
  static const Color primaryGlow = Color(0x662563EB);

  // ── Gradients ──
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [Color(0xFF3B82F6), Color(0xFF1D4ED8)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient glassSpecularGradient = LinearGradient(
    colors: [
      Color(0x80FFFFFF),
      Color(0x1AFFFFFF),
      Color(0x00FFFFFF),
    ],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );

  // ── Functional Accents ──
  static const Color orange = Color(0xFFF97316);
  static const Color purple = Color(0xFF818CF8);
  static const Color blue = Color(0xFF38BDF8);
  static const Color success = Color(0xFF34D399);
  static const Color warning = Color(0xFFFBBF24);
  static const Color danger = Color(0xFFF87171);

  // ── High-Contrast Text (pure white / ice slate) ──
  static const Color textPrimary = Color(0xFFFFFFFF);
  static const Color textSecondary = Color(0xFF94A3B8);
  static const Color textTertiary = Color(0xFF64748B);
  static const Color textOnAccent = Color(0xFFFFFFFF);
  static const Color textDark = Color(0xFF000000);

  // ── Borders & Dividers ──
  static const Color borderSubtle = Color(0x1FFFFFFF);
  static const Color borderLight = Color(0x40FFFFFF);
  static const Color borderPrimary = Color(0x992563EB);
}
