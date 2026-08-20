import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/glass_colors.dart';

/// A frosted glass card widget with backdrop blur and subtle inner refraction border.
/// Core building block for all UI surfaces in the Liquid Glass design system.
class GlassCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final double borderRadius;
  final double blurSigma;
  final Color backgroundColor;
  final Color borderColor;
  final double borderWidth;
  final VoidCallback? onTap;

  const GlassCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(18),
    this.borderRadius = GlassColors.radiusMedium,
    this.blurSigma = GlassColors.blurSigmaMedium,
    this.backgroundColor = GlassColors.glassBackground,
    this.borderColor = GlassColors.glassBorderMedium,
    this.borderWidth = 1.0,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final card = ClipRRect(
      borderRadius: BorderRadius.circular(borderRadius),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: blurSigma, sigmaY: blurSigma),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            color: backgroundColor,
            borderRadius: BorderRadius.circular(borderRadius),
            border: Border.all(
              color: borderColor,
              width: borderWidth,
            ),
            boxShadow: const [
              BoxShadow(
                color: GlassColors.glassShadow,
                blurRadius: 30,
                offset: Offset(0, 10),
              ),
            ],
          ),
          child: child,
        ),
      ),
    );

    if (onTap != null) {
      return GestureDetector(
        onTap: onTap,
        child: card,
      );
    }

    return card;
  }
}
