import 'dart:io' show Platform;
import 'package:flutter/material.dart';
import 'app_colors.dart';

class AppTheme {
  static String get _fontFamily {
    try {
      if (Platform.isIOS || Platform.isMacOS) {
        return '.SF Pro Display';
      }
    } catch (_) {}
    return 'Inter';
  }

  static ThemeData get darkLiquidGlassTheme {
    final font = _fontFamily;

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: Colors.transparent,
      primaryColor: AppColors.primary,
      fontFamily: font,
      colorScheme: const ColorScheme.dark(
        primary: AppColors.primary,
        secondary: AppColors.primaryLight,
        surface: AppColors.surfaceSolid,
        error: AppColors.danger,
        onPrimary: AppColors.textOnAccent,
        onSurface: AppColors.textPrimary,
      ),
      textTheme: TextTheme(
        displayLarge: TextStyle(fontFamily: font, color: AppColors.textPrimary, fontWeight: FontWeight.w800, fontSize: 32, letterSpacing: -0.5),
        headlineLarge: TextStyle(fontFamily: font, color: AppColors.textPrimary, fontWeight: FontWeight.w700, fontSize: 24, letterSpacing: -0.3),
        headlineMedium: TextStyle(fontFamily: font, color: AppColors.textPrimary, fontWeight: FontWeight.w700, fontSize: 20),
        titleLarge: TextStyle(fontFamily: font, color: AppColors.textPrimary, fontWeight: FontWeight.w600, fontSize: 18),
        titleMedium: TextStyle(fontFamily: font, color: AppColors.textPrimary, fontWeight: FontWeight.w600, fontSize: 16),
        bodyLarge: TextStyle(fontFamily: font, color: AppColors.textPrimary, fontSize: 15),
        bodyMedium: TextStyle(fontFamily: font, color: AppColors.textSecondary, fontSize: 13),
        bodySmall: TextStyle(fontFamily: font, color: AppColors.textTertiary, fontSize: 11),
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: true,
        iconTheme: const IconThemeData(color: AppColors.textPrimary),
        titleTextStyle: TextStyle(
          fontFamily: font,
          color: AppColors.textPrimary,
          fontWeight: FontWeight.w600,
          fontSize: 17,
        ),
      ),
      cardTheme: CardThemeData(
        color: AppColors.surfaceCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(26),
          side: const BorderSide(color: AppColors.borderLight, width: 1.2),
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: Colors.transparent,
        selectedItemColor: AppColors.primaryLight,
        unselectedItemColor: AppColors.textTertiary,
        type: BottomNavigationBarType.fixed,
        elevation: 0,
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: AppColors.surfaceSolid,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(28),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: AppColors.surfaceSolid,
        contentTextStyle: TextStyle(
          fontFamily: font,
          color: AppColors.textPrimary,
          fontSize: 14,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
        ),
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  static ThemeData get liquidGlassTheme => darkLiquidGlassTheme;
  static ThemeData get darkTheme => darkLiquidGlassTheme;
}
