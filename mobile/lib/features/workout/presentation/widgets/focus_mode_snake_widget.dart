import 'dart:math' as math;
import 'package:flutter/material.dart';

class FocusModeSnakeWidget extends StatefulWidget {
  final Widget child;
  final bool isFocused;

  const FocusModeSnakeWidget({
    super.key,
    required this.child,
    required this.isFocused,
  });

  @override
  State<FocusModeSnakeWidget> createState() => _FocusModeSnakeWidgetState();
}

class _FocusModeSnakeWidgetState extends State<FocusModeSnakeWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 8),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!widget.isFocused) return widget.child;

    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return CustomPaint(
          foregroundPainter: FocusModeBorderPainter(progress: _controller.value),
          child: child,
        );
      },
      child: widget.child,
    );
  }
}

class FocusModeBorderPainter extends CustomPainter {
  final double progress;

  FocusModeBorderPainter({required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    final rect = RRect.fromRectAndRadius(
      Offset.zero & size,
      const Radius.circular(20),
    );

    // 8.0s total cycle:
    // 0.0 -> 0.45: Snake 1-lap sweep with Bezier curve
    // 0.50 -> 0.90: Soft Breathing Aura
    if (progress <= 0.45) {
      final t = progress / 0.45;
      final curveVal = const Cubic(0.36, 0.0, 0.22, 1.0).transform(t);
      final angle = -0.327 * 2 * math.pi + curveVal * 2 * math.pi;

      final snakePaint = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.5
        ..shader = SweepGradient(
          colors: const [
            Colors.transparent,
            Color(0xFFB8F526),
            Color(0xFF00F0FF),
            Colors.transparent,
          ],
          stops: const [0.0, 0.08, 0.16, 0.26],
          transform: GradientRotation(angle),
        ).createShader(Offset.zero & size);

      canvas.drawRRect(rect, snakePaint);
    } else if (progress >= 0.50 && progress <= 0.90) {
      final t = (progress - 0.50) / 0.40;
      final breathOpacity = (t < 0.5 ? t * 2 : (1 - t) * 2) * 0.68;

      final auraPaint = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = const Color(0xFFB8F526).withOpacity(breathOpacity);

      canvas.drawRRect(rect, auraPaint);
    }
  }

  @override
  bool shouldRepaint(covariant FocusModeBorderPainter oldDelegate) =>
      oldDelegate.progress != progress;
}
