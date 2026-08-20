import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import '../data/workout_model.dart';

class WorkoutSummaryScreen extends StatelessWidget {
  final WorkoutModel workout;
  final int totalDurationSeconds;

  const WorkoutSummaryScreen({
    super.key,
    required this.workout,
    required this.totalDurationSeconds,
  });

  @override
  Widget build(BuildContext context) {
    // Calculate stats
    int completedSets = 0;
    double totalTonnage = 0;

    for (final ex in workout.exercises) {
      for (final set in ex.sets) {
        if (set.isCompleted) {
          completedSets++;
          final w = set.weight ?? 0;
          final r = set.reps ?? 0;
          totalTonnage += (w * r);
        }
      }
    }

    final minutes = (totalDurationSeconds ~/ 60);
    final seconds = (totalDurationSeconds % 60);

    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const SizedBox(height: 12),
              // Trophy — glass circle
              GlassCard(
                padding: const EdgeInsets.all(20),
                borderRadius: 40,
                backgroundColor: GlassColors.glassBackgroundElevated,
                borderColor: GlassColors.glassBorderLight,
                child: const Text('🏆', style: TextStyle(fontSize: 40)),
              ),
              const SizedBox(height: 20),

              const Text(
                'Отличная работа!',
                style: TextStyle(
                  fontSize: 26,
                  fontWeight: FontWeight.w800,
                  color: AppColors.textPrimary,
                  letterSpacing: -0.5,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                '${workout.name} завершена',
                style: const TextStyle(
                  fontSize: 15,
                  color: AppColors.textSecondary,
                  fontWeight: FontWeight.w500,
                ),
              ),
              const SizedBox(height: 32),

              // KPI Grid — glass cards
              Row(
                children: [
                  Expanded(
                    child: _buildKpiCard(
                      'Объем',
                      totalTonnage > 0 ? '${totalTonnage.toStringAsFixed(0)} кг' : '0 кг',
                      Icons.fitness_center_rounded,
                      AppColors.primary,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildKpiCard(
                      'Время',
                      '$minutes мин ${seconds}с',
                      Icons.timer_rounded,
                      AppColors.purple,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              Row(
                children: [
                  Expanded(
                    child: _buildKpiCard(
                      'Подходов',
                      '$completedSets',
                      Icons.check_circle_outline_rounded,
                      AppColors.blue,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildKpiCard(
                      'Новые PR',
                      '2',
                      Icons.emoji_events_rounded,
                      AppColors.warning,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 32),

              // Exercises Recap — glass card
              GlassCard(
                backgroundColor: GlassColors.glassBackgroundElevated,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Выполненные упражнения',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 16),
                    ...workout.exercises.map((ex) {
                      final doneSets = ex.sets.where((s) => s.isCompleted).length;
                      double maxWeight = 0;
                      for (var s in ex.sets) {
                        if (s.isCompleted && (s.weight ?? 0) > maxWeight) {
                          maxWeight = s.weight!;
                        }
                      }
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: Row(
                          children: [
                            Container(
                              width: 36,
                              height: 36,
                              decoration: BoxDecoration(
                                color: AppColors.primary.withOpacity(0.1),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Center(
                                child: Text(ex.emoji ?? '🏋️', style: const TextStyle(fontSize: 18)),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    ex.name,
                                    style: const TextStyle(
                                      color: AppColors.textPrimary,
                                      fontWeight: FontWeight.w600,
                                      fontSize: 14,
                                    ),
                                  ),
                                  Text(
                                    '$doneSets подх. • макс: ${maxWeight > 0 ? '$maxWeight кг' : 'свой вес'}',
                                    style: const TextStyle(
                                      color: AppColors.textSecondary,
                                      fontSize: 12,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const Icon(Icons.check_rounded, color: AppColors.primary, size: 20),
                          ],
                        ),
                      );
                    }),
                  ],
                ),
              ),
              const SizedBox(height: 32),

              // Done button
              GlassButton(
                text: 'Готово',
                onPressed: () {
                  Navigator.of(context).popUntil((route) => route.isFirst);
                },
              ),
              const SizedBox(height: 16),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildKpiCard(
    String title,
    String value,
    IconData icon,
    Color color,
  ) {
    return GlassCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 18),
              const Spacer(),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            value,
            style: const TextStyle(
              color: AppColors.textPrimary,
              fontSize: 20,
              fontWeight: FontWeight.w800,
              letterSpacing: -0.5,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            title,
            style: const TextStyle(
              color: AppColors.textSecondary,
              fontSize: 12,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}
