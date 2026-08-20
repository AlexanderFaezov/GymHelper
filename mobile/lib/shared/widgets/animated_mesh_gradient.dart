import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/glass_colors.dart';

/// Animated mesh gradient background in dark sapphire / midnight steel-blue palette
class AnimatedMeshGradient extends StatefulWidget {
  final Widget? child;

  const AnimatedMeshGradient({super.key, this.child});

  @override
  State<AnimatedMeshGradient> createState() => _AnimatedMeshGradientState();
}

class _AnimatedMeshGradientState extends State<AnimatedMeshGradient>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 22),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return RepaintBoundary(
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, child) {
          return CustomPaint(
            painter: _MeshGradientPainter(
              progress: _controller.value,
              colors: GlassColors.meshGradientColors,
            ),
            child: child,
          );
        },
        child: widget.child,
      ),
    );
  }
}

class _MeshGradientPainter extends CustomPainter {
  final double progress;
  final List<Color> colors;

  _MeshGradientPainter({
    required this.progress,
    required this.colors,
  });

  @override
  void paint(Canvas canvas, Size size) {
    // Dark Midnight Base fill
    canvas.drawRect(
      Rect.fromLTWH(0, 0, size.width, size.height),
      Paint()..color = const Color(0xFF080C14),
    );

    final blobConfigs = [
      _BlobConfig(
        baseX: 0.2, baseY: 0.15,
        radiusX: 0.65, radiusY: 0.55,
        driftX: 0.12, driftY: 0.08,
        phaseOffset: 0.0,
      ),
      _BlobConfig(
        baseX: 0.8, baseY: 0.25,
        radiusX: 0.55, radiusY: 0.60,
        driftX: 0.10, driftY: 0.15,
        phaseOffset: 0.3,
      ),
      _BlobConfig(
        baseX: 0.5, baseY: 0.65,
        radiusX: 0.70, radiusY: 0.50,
        driftX: 0.15, driftY: 0.10,
        phaseOffset: 0.6,
      ),
      _BlobConfig(
        baseX: 0.15, baseY: 0.85,
        radiusX: 0.50, radiusY: 0.55,
        driftX: 0.08, driftY: 0.12,
        phaseOffset: 0.45,
      ),
      _BlobConfig(
        baseX: 0.85, baseY: 0.80,
        radiusX: 0.55, radiusY: 0.55,
        driftX: 0.10, driftY: 0.10,
        phaseOffset: 0.8,
      ),
    ];

    for (int i = 0; i < blobConfigs.length && i < colors.length; i++) {
      final config = blobConfigs[i];
      final t = (progress + config.phaseOffset) % 1.0;

      final cx = (config.baseX + math.sin(t * 2 * math.pi) * config.driftX) * size.width;
      final cy = (config.baseY + math.cos(t * 2 * math.pi + 0.5) * config.driftY) * size.height;
      final rx = config.radiusX * size.width;
      final ry = config.radiusY * size.height;

      final paint = Paint()
        ..shader = RadialGradient(
          center: Alignment.center,
          radius: 1.0,
          colors: [
            colors[i].withOpacity(0.45),
            colors[i].withOpacity(0.0),
          ],
        ).createShader(
          Rect.fromCenter(center: Offset(cx, cy), width: rx * 2, height: ry * 2),
        );

      canvas.drawOval(
        Rect.fromCenter(center: Offset(cx, cy), width: rx * 2, height: ry * 2),
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _MeshGradientPainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}

class _BlobConfig {
  final double baseX, baseY;
  final double radiusX, radiusY;
  final double driftX, driftY;
  final double phaseOffset;

  const _BlobConfig({
    required this.baseX,
    required this.baseY,
    required this.radiusX,
    required this.radiusY,
    required this.driftX,
    required this.driftY,
    required this.phaseOffset,
  });
}
