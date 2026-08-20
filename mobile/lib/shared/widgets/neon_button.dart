import 'package:flutter/material.dart';
import 'glass_button.dart';

/// Legacy NeonButton — now wraps GlassButton for backward compatibility.
class NeonButton extends StatelessWidget {
  final String text;
  final VoidCallback? onPressed;
  final IconData? icon;
  final bool isLoading;
  final double? width;
  final double height;
  final bool isFullWidth;

  const NeonButton({
    super.key,
    required this.text,
    required this.onPressed,
    this.icon,
    this.isLoading = false,
    this.width,
    this.height = 54,
    this.isFullWidth = true,
  });

  @override
  Widget build(BuildContext context) {
    return GlassButton(
      text: text,
      onPressed: onPressed,
      icon: icon,
      isLoading: isLoading,
      width: width,
      height: height,
      isFullWidth: isFullWidth,
      isPrimary: true,
    );
  }
}
