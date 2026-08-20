import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';

/// Frosted glass text field with soft inner glow on focus.
class GlassTextField extends StatelessWidget {
  final TextEditingController controller;
  final String label;
  final String? hint;
  final IconData? prefixIcon;
  final Widget? suffixIcon;
  final bool obscureText;
  final TextInputType keyboardType;
  final String? Function(String?)? validator;

  const GlassTextField({
    super.key,
    required this.controller,
    required this.label,
    this.hint,
    this.prefixIcon,
    this.suffixIcon,
    this.obscureText = false,
    this.keyboardType = TextInputType.text,
    this.validator,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            color: AppColors.textSecondary,
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 8),
        ClipRRect(
          borderRadius: BorderRadius.circular(GlassColors.radiusSmall),
          child: BackdropFilter(
            filter: ImageFilter.blur(
              sigmaX: GlassColors.blurSigmaLight,
              sigmaY: GlassColors.blurSigmaLight,
            ),
            child: TextFormField(
              controller: controller,
              obscureText: obscureText,
              keyboardType: keyboardType,
              validator: validator,
              style: const TextStyle(
                color: AppColors.textPrimary,
                fontSize: 15,
                fontWeight: FontWeight.w500,
              ),
              decoration: InputDecoration(
                hintText: hint,
                hintStyle: const TextStyle(color: AppColors.textTertiary),
                filled: true,
                fillColor: GlassColors.glassBackground,
                prefixIcon: prefixIcon != null
                    ? Icon(prefixIcon, color: AppColors.textSecondary, size: 20)
                    : null,
                suffixIcon: suffixIcon,
                contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(GlassColors.radiusSmall),
                  borderSide: const BorderSide(color: GlassColors.glassBorderSubtle),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(GlassColors.radiusSmall),
                  borderSide: const BorderSide(color: GlassColors.glassBorderMedium),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(GlassColors.radiusSmall),
                  borderSide: BorderSide(
                    color: AppColors.primary.withOpacity(0.5),
                    width: 1.5,
                  ),
                ),
                errorBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(GlassColors.radiusSmall),
                  borderSide: const BorderSide(color: AppColors.danger),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
