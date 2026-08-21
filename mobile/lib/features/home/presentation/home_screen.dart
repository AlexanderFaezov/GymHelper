import 'package:flutter/material.dart';
import 'package:pulseup/core/api/api_client.dart';
import 'package:pulseup/core/api/api_endpoints.dart';
import 'package:pulseup/core/storage/local_storage.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import '../../workout/presentation/presets/presets_modal.dart';
import '../../workout/presentation/active_workout_screen.dart';

class HomeScreen extends StatefulWidget {
  final Function(int)? onNavigateTab;
  final VoidCallback? onStartWorkout;

  const HomeScreen({
    super.key,
    this.onNavigateTab,
    this.onStartWorkout,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String _displayName = 'Атлет';
  Map<String, dynamic>? _summary;
  Map<String, dynamic>? _activeProgram;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadDashboardData();
  }

  void _openPresetsModal() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => PresetsModal(
        onSelectPreset: (preset) {
          final workoutExercises = preset.exercises.map((e) => e.toWorkoutExercise()).toList();
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => ActiveWorkoutScreen(
                programName: preset.name,
                prefilledWorkoutExercises: workoutExercises,
              ),
            ),
          );
        },
      ),
    );
  }

  Future<void> _loadDashboardData() async {
    final name = await LocalStorage.getDisplayName();
    if (name != null) {
      setState(() {
        _displayName = name;
      });
    }

    try {
      final dio = ApiClient().dio;
      final results = await Future.wait([
        dio.get(ApiEndpoints.analyticsSummary),
        dio.get(ApiEndpoints.activeProgram),
      ]);

      setState(() {
        _summary = results[0].data;
        _activeProgram = results[1].data;
        _isLoading = false;
      });
    } catch (_) {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final streak = _summary?['streak'] ?? 3;
    final volume = _summary?['totalVolumeThisMonth'] ?? 14250;
    final totalWorkouts = _summary?['totalWorkouts'] ?? 12;
    final weeklyProgress = 0.75;

    return Scaffold(
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _loadDashboardData,
          color: AppColors.primary,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // ── Minimal Header ──
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Привет, $_displayName',
                          style: const TextStyle(
                            color: AppColors.textSecondary,
                            fontSize: 15,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        const SizedBox(height: 2),
                        const Text(
                          'Готовы к тренировке?',
                          style: TextStyle(
                            color: AppColors.textPrimary,
                            fontSize: 24,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -0.3,
                          ),
                        ),
                      ],
                    ),
                    GlassCard(
                      padding: const EdgeInsets.all(10),
                      borderRadius: GlassColors.radiusSmall,
                      child: const Icon(
                        Icons.settings_outlined,
                        color: AppColors.textSecondary,
                        size: 22,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // ── Stats Grid — 2 small glass widgets ──
                Row(
                  children: [
                    Expanded(
                      child: GlassCard(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Container(
                                  width: 32,
                                  height: 32,
                                  decoration: BoxDecoration(
                                    color: AppColors.orange.withOpacity(0.15),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: const Icon(Icons.local_fire_department_rounded, color: AppColors.orange, size: 18),
                                ),
                                const Spacer(),
                                Text(
                                  '$streak',
                                  style: const TextStyle(
                                    fontSize: 28,
                                    fontWeight: FontWeight.w800,
                                    color: AppColors.textPrimary,
                                    letterSpacing: -1,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            const Text(
                              'Дней подряд',
                              style: TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 13,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: GlassCard(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Container(
                                  width: 32,
                                  height: 32,
                                  decoration: BoxDecoration(
                                    color: AppColors.primary.withOpacity(0.15),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: const Icon(Icons.trending_up_rounded, color: AppColors.primary, size: 18),
                                ),
                                const Spacer(),
                                Text(
                                  '${(weeklyProgress * 100).toInt()}%',
                                  style: const TextStyle(
                                    fontSize: 28,
                                    fontWeight: FontWeight.w800,
                                    color: AppColors.textPrimary,
                                    letterSpacing: -1,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            const Text(
                              'Прогресс недели',
                              style: TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 13,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                // ── Main CTA — Start Workout Glass Card ──
                GlassCard(
                  backgroundColor: GlassColors.glassBackgroundElevated,
                  borderColor: GlassColors.glassBorderLight,
                  padding: const EdgeInsets.all(22),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'Push Day',
                                  style: TextStyle(
                                    fontSize: 22,
                                    fontWeight: FontWeight.w700,
                                    color: AppColors.textPrimary,
                                    letterSpacing: -0.3,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  'Грудь, Плечи, Трицепс',
                                  style: TextStyle(
                                    fontSize: 14,
                                    color: AppColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              color: AppColors.primary.withOpacity(0.12),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: const Text(
                              'PPL',
                              style: TextStyle(
                                color: AppColors.primary,
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),

                      // Info chips
                      Row(
                        children: [
                          _buildGlassChip(Icons.fitness_center_rounded, '6 упр.'),
                          const SizedBox(width: 8),
                          _buildGlassChip(Icons.access_time_rounded, '~50 мин'),
                          const SizedBox(width: 8),
                          _buildGlassChip(Icons.bolt_rounded, 'Средняя'),
                        ],
                      ),
                      const SizedBox(height: 20),

                      Row(
                        children: [
                          Expanded(
                            flex: 2,
                            child: GlassButton(
                              text: 'Старт',
                              icon: Icons.play_arrow_rounded,
                              onPressed: () {
                                widget.onStartWorkout?.call();
                              },
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            flex: 2,
                            child: GlassButton(
                              text: 'Пресеты',
                              icon: Icons.bookmark_border_rounded,
                              backgroundColor: GlassColors.glassBackground,
                              textColor: AppColors.primary,
                              borderColor: AppColors.primary.withOpacity(0.3),
                              onPressed: _openPresetsModal,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),

                // ── Volume & Workouts info card ──
                GlassCard(
                  padding: const EdgeInsets.all(18),
                  child: Row(
                    children: [
                      Expanded(
                        child: _buildStatItem(
                          icon: Icons.fitness_center_rounded,
                          iconColor: AppColors.purple,
                          label: 'Объём / мес',
                          value: '${(volume / 1000).toStringAsFixed(1)} т',
                        ),
                      ),
                      Container(
                        width: 1,
                        height: 40,
                        color: GlassColors.glassBorderSubtle,
                      ),
                      Expanded(
                        child: _buildStatItem(
                          icon: Icons.calendar_today_rounded,
                          iconColor: AppColors.blue,
                          label: 'Тренировок',
                          value: '$totalWorkouts',
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildGlassChip(IconData icon, String text) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: GlassColors.glassBackground,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: GlassColors.glassBorderSubtle),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, color: AppColors.textSecondary, size: 14),
          const SizedBox(width: 5),
          Text(
            text,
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

  Widget _buildStatItem({
    required IconData icon,
    required Color iconColor,
    required String label,
    required String value,
  }) {
    return Column(
      children: [
        Icon(icon, color: iconColor, size: 20),
        const SizedBox(height: 8),
        Text(
          value,
          style: const TextStyle(
            color: AppColors.textPrimary,
            fontSize: 18,
            fontWeight: FontWeight.w800,
            letterSpacing: -0.5,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          label,
          style: const TextStyle(
            color: AppColors.textSecondary,
            fontSize: 12,
          ),
        ),
      ],
    );
  }
}
