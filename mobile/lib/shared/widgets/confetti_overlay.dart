import 'dart:math';
import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';

class ConfettiParticle {
  double x;
  double y;
  double vx;
  double vy;
  double size;
  Color color;
  double rotation;
  double rotationSpeed;
  double opacity;
  bool isCircle;

  ConfettiParticle({
    required this.x,
    required this.y,
    required this.vx,
    required this.vy,
    required this.size,
    required this.color,
    required this.rotation,
    required this.rotationSpeed,
    this.opacity = 1.0,
    required this.isCircle,
  });
}

class ConfettiOverlay extends StatefulWidget {
  final int particleCount;
  final Duration duration;

  const ConfettiOverlay({
    super.key,
    this.particleCount = 70,
    this.duration = const Duration(milliseconds: 2800),
  });

  @override
  State<ConfettiOverlay> createState() => _ConfettiOverlayState();
}

class _ConfettiOverlayState extends State<ConfettiOverlay>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  final List<ConfettiParticle> _particles = [];
  final Random _random = Random();

  final List<Color> _colors = const [
    AppColors.primary,
    AppColors.purple,
    AppColors.blue,
    AppColors.warning,
    AppColors.accent,
    Color(0xFFFF5252),
    Color(0xFFFFEB3B),
    Color(0xFF69F0AE),
  ];

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: widget.duration,
    );

    _controller.addListener(() {
      setState(() {
        final progress = _controller.value;
        for (var p in _particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.25; // gravity
          p.rotation += p.rotationSpeed;
          p.vx *= 0.98; // drag
          if (progress > 0.6) {
            p.opacity = ((1.0 - progress) / 0.4).clamp(0.0, 1.0);
          }
        }
      });
    });

    // Start celebration animation
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _initParticles();
      _controller.forward();
    });
  }

  void _initParticles() {
    final size = MediaQuery.of(context).size;
    final originX = size.width / 2;
    final originY = size.height * 0.35; // Fire from trophy height

    _particles.clear();
    for (int i = 0; i < widget.particleCount; i++) {
      final angle = _random.nextDouble() * 2 * pi;
      final speed = _random.nextDouble() * 14 + 6;
      _particles.add(
        ConfettiParticle(
          x: originX,
          y: originY,
          vx: cos(angle) * speed,
          vy: sin(angle) * speed - 6.0, // strong burst upwards
          size: _random.nextDouble() * 8 + 6,
          color: _colors[_random.nextInt(_colors.length)],
          rotation: _random.nextDouble() * 2 * pi,
          rotationSpeed: (_random.nextDouble() - 0.5) * 0.3,
          isCircle: _random.nextBool(),
        ),
      );
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: CustomPaint(
        size: Size.infinite,
        painter: _ConfettiPainter(_particles),
      ),
    );
  }
}

class _ConfettiPainter extends CustomPainter {
  final List<ConfettiParticle> particles;

  _ConfettiPainter(this.particles);

  @override
  void paint(Canvas canvas, Size size) {
    for (final p in particles) {
      if (p.opacity <= 0) continue;
      final paint = Paint()
        ..color = p.color.withOpacity(p.opacity)
        ..style = PaintingStyle.fill;

      canvas.save();
      canvas.translate(p.x, p.y);
      canvas.rotate(p.rotation);

      if (p.isCircle) {
        canvas.drawCircle(Offset.zero, p.size / 2, paint);
      } else {
        final rect = Rect.fromCenter(
          center: Offset.zero,
          width: p.size * 1.4,
          height: p.size * 0.7,
        );
        canvas.drawRRect(
          RRect.fromRectAndRadius(rect, const Radius.circular(2)),
          paint,
        );
      }
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(covariant _ConfettiPainter oldDelegate) => true;
}
