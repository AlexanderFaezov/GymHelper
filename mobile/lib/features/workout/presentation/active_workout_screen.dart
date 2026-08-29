import 'dart:async';
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import '../../exercises/data/exercise_model.dart';
import '../../exercises/data/exercises_repository.dart';
import '../data/workout_model.dart';
import '../data/workout_repository.dart';
import 'widgets/rest_timer_sheet.dart';
import 'widgets/focus_mode_snake_widget.dart';
import 'presets/presets_modal.dart';
import 'workout_summary_screen.dart';

class ActiveWorkoutScreen extends StatefulWidget {
  final String? programName;
  final List<ExerciseModel>? initialExercises;
  final List<WorkoutExerciseModel>? prefilledWorkoutExercises;

  const ActiveWorkoutScreen({
    super.key,
    this.programName,
    this.initialExercises,
    this.prefilledWorkoutExercises,
  });

  @override
  State<ActiveWorkoutScreen> createState() => _ActiveWorkoutScreenState();
}

class _ActiveWorkoutScreenState extends State<ActiveWorkoutScreen> {
  final WorkoutRepository _workoutRepository = WorkoutRepository();
  final ExercisesRepository _exercisesRepository = ExercisesRepository();

  late WorkoutModel _workout;
  Timer? _timer;
  int _secondsElapsed = 0;
  bool _isLoading = false;
  final Set<String> _manuallyExpandedExerciseIds = {};

  @override
  void initState() {
    super.initState();
    _initWorkout();
    _startTimer();
  }

  void _initWorkout() {
    final exercises = <WorkoutExerciseModel>[];

    if (widget.prefilledWorkoutExercises != null && widget.prefilledWorkoutExercises!.isNotEmpty) {
      exercises.addAll(widget.prefilledWorkoutExercises!);
    } else if (widget.initialExercises != null && widget.initialExercises!.isNotEmpty) {
      for (int i = 0; i < widget.initialExercises!.length; i++) {
        final ex = widget.initialExercises![i];
        exercises.add(
          WorkoutExerciseModel(
            id: 'we_$i',
            exerciseId: ex.id,
            name: ex.name,
            equipment: ex.equipmentName,
            muscle: ex.muscleName,
            orderIndex: i,
            sets: [
              WorkoutSetModel(id: 's_${i}_1', setNumber: 1, weight: 60, reps: 10, previousInfo: '60 × 10'),
              WorkoutSetModel(id: 's_${i}_2', setNumber: 2, weight: 60, reps: 10, previousInfo: '60 × 10'),
              WorkoutSetModel(id: 's_${i}_3', setNumber: 3, weight: 60, reps: 10, previousInfo: '60 × 10'),
            ],
          ),
        );
      }
    } else {
      exercises.addAll([
        WorkoutExerciseModel(
          id: 'we_1',
          exerciseId: 'ex_1',
          name: 'Жим штанги лёжа',
          equipment: 'Штанга',
          muscle: 'Грудь',
          orderIndex: 0,
          sets: [
            WorkoutSetModel(id: 's_1_1', setNumber: 1, weight: 80, reps: 10, previousInfo: '80 × 10'),
            WorkoutSetModel(id: 's_1_2', setNumber: 2, weight: 80, reps: 10, previousInfo: '80 × 10'),
            WorkoutSetModel(id: 's_1_3', setNumber: 3, weight: 85, reps: 8, previousInfo: '80 × 10'),
          ],
        ),
        WorkoutExerciseModel(
          id: 'we_2',
          exerciseId: 'ex_2',
          name: 'Жим гантелей на наклонной',
          equipment: 'Гантели',
          muscle: 'Грудь',
          orderIndex: 1,
          sets: [
            WorkoutSetModel(id: 's_2_1', setNumber: 1, weight: 28, reps: 10, previousInfo: '26 × 10'),
            WorkoutSetModel(id: 's_2_2', setNumber: 2, weight: 28, reps: 10, previousInfo: '26 × 10'),
            WorkoutSetModel(id: 's_2_3', setNumber: 3, weight: 28, reps: 8, previousInfo: '26 × 10'),
          ],
        ),
      ]);
    }

    _workout = WorkoutModel(
      id: 'active_workout_${DateTime.now().millisecondsSinceEpoch}',
      userId: 'user_1',
      name: widget.programName ?? 'Силовая тренировка (Грудь / Трицепс)',
      startedAt: DateTime.now(),
      exercises: exercises,
    );
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (mounted && _workout.exercises.isNotEmpty) {
        setState(() {
          _secondsElapsed++;
        });
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _toggleSetCompletion(WorkoutExerciseModel ex, WorkoutSetModel set) {
    HapticFeedback.mediumImpact();
    setState(() {
      set.isCompleted = !set.isCompleted;
    });

    if (set.isCompleted) {
      RestTimerSheet.show(context, initialSeconds: 90);
    }
  }

  void _addSet(WorkoutExerciseModel ex) {
    HapticFeedback.lightImpact();
    setState(() {
      final lastSet = ex.sets.isNotEmpty ? ex.sets.last : null;
      final newSetNumber = ex.sets.length + 1;
      ex.sets.add(
        WorkoutSetModel(
          id: 's_${ex.id}_$newSetNumber',
          setNumber: newSetNumber,
          weight: lastSet?.weight ?? 60,
          reps: lastSet?.reps ?? 10,
          previousInfo: lastSet != null ? '${lastSet.weight} × ${lastSet.reps}' : '—',
        ),
      );
    });
  }

  void _removeSet(WorkoutExerciseModel ex, WorkoutSetModel set) {
    HapticFeedback.lightImpact();
    setState(() {
      ex.sets.remove(set);
      for (int i = 0; i < ex.sets.length; i++) {
        ex.sets[i].setNumber = i + 1;
      }
    });
  }

  void _openHistoryModal() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return ClipRRect(
          borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 30, sigmaY: 30),
            child: Container(
              color: GlassColors.glassBackgroundHeavy,
              child: DraggableScrollableSheet(
                initialChildSize: 0.8,
                minChildSize: 0.4,
                maxChildSize: 0.95,
                expand: false,
                builder: (context, scrollController) {
                  return Column(
                    children: [
                      const SizedBox(height: 12),
                      Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(
                          color: AppColors.textTertiary.withOpacity(0.4),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                      const Padding(
                        padding: EdgeInsets.all(16),
                        child: Text(
                          'История тренировок',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                      Expanded(
                        child: ListView(
                          controller: scrollController,
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          children: [
                            _buildSampleHistoryCard(
                              date: '28 авг 2026 • 17:30',
                              duration: '52 мин',
                              volume: '6.4 т',
                              setsCount: '10 подходов',
                              exerciseName: 'Жим штанги лёжа на горизонтальной скамье',
                            ),
                            const SizedBox(height: 12),
                            _buildSampleHistoryCard(
                              date: '26 авг 2026 • 18:15',
                              duration: '48 мин',
                              volume: '7.8 т',
                              setsCount: '9 подходов',
                              exerciseName: 'Подтягивания на перекладине широким хватом',
                            ),
                            const SizedBox(height: 12),
                            _buildSampleHistoryCard(
                              date: '24 авг 2026 • 11:00',
                              duration: '60 мин',
                              volume: '10.5 т',
                              setsCount: '10 подходов',
                              exerciseName: 'Приседания со штангой на плечах',
                            ),
                            const SizedBox(height: 24),
                          ],
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildSampleHistoryCard({
    required String date,
    required String duration,
    required String volume,
    required String setsCount,
    required String exerciseName,
  }) {
    return GlassCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                date,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w800,
                  color: AppColors.textPrimary,
                ),
              ),
              Row(
                children: [
                  IconButton(
                    icon: const Icon(Icons.edit_outlined, size: 18, color: AppColors.textSecondary),
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Редактирование записи')),
                      );
                    },
                  ),
                  IconButton(
                    icon: const Icon(Icons.delete_outline_rounded, size: 18, color: AppColors.danger),
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Запись удалена')),
                      );
                    },
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(
                  color: AppColors.primary.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.primary.withOpacity(0.3)),
                ),
                child: Text(
                  'Объём: $volume',
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primary),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(
                  color: Colors.lightBlue.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.lightBlue.withOpacity(0.3)),
                ),
                child: Text(
                  'Время: $duration',
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: Colors.lightBlue),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.white.withOpacity(0.14)),
                ),
                child: Text(
                  'Подходы: $setsCount',
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: Colors.white),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: Colors.black.withOpacity(0.3),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.white.withOpacity(0.06)),
            ),
            child: Row(
              children: [
                Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: AppColors.primary.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Center(
                    child: Icon(Icons.fitness_center_rounded, color: AppColors.primary, size: 20),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    exerciseName,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w800,
                      color: AppColors.textPrimary,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _openPresetsModal() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => PresetsModal(
        onSelectPreset: (preset) {
          setState(() {
            final workoutExercises = preset.exercises.map((e) => e.toWorkoutExercise()).toList();
            _workout.exercises.addAll(workoutExercises);
          });
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Пресет «${preset.name}» загружен в тренировку!')),
          );
        },
      ),
    );
  }

  void _showAddExerciseModal() async {
    final exercises = await _exercisesRepository.getExercises();
    if (!mounted) return;

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (context) {
        return ClipRRect(
          borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 30, sigmaY: 30),
            child: Container(
              color: GlassColors.glassBackgroundHeavy,
              child: DraggableScrollableSheet(
                initialChildSize: 0.7,
                minChildSize: 0.4,
                maxChildSize: 0.9,
                expand: false,
                builder: (context, scrollController) {
                  return Column(
                    children: [
                      const SizedBox(height: 12),
                      Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(
                          color: AppColors.textTertiary.withOpacity(0.4),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                      const Padding(
                        padding: EdgeInsets.all(16),
                        child: Text(
                          'Добавить упражнение',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                      Expanded(
                        child: ListView.builder(
                          controller: scrollController,
                          itemCount: exercises.length,
                          itemBuilder: (context, index) {
                            final item = exercises[index];
                            return ListTile(
                              leading: Container(
                                width: 40,
                                height: 40,
                                decoration: BoxDecoration(
                                  color: AppColors.primary.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Center(
                                  child: Text(item.emoji, style: const TextStyle(fontSize: 20)),
                                ),
                              ),
                              title: Text(
                                item.name,
                                style: const TextStyle(
                                  color: AppColors.textPrimary,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              subtitle: Text(
                                '${item.muscleName} • ${item.equipmentName}',
                                style: const TextStyle(
                                  color: AppColors.textSecondary,
                                  fontSize: 12,
                                ),
                              ),
                              trailing: const Icon(Icons.add_circle_outline_rounded, color: AppColors.primary),
                              onTap: () {
                                Navigator.pop(context);
                                setState(() {
                                  _workout.exercises.add(
                                    WorkoutExerciseModel(
                                      id: 'we_${DateTime.now().millisecondsSinceEpoch}',
                                      exerciseId: item.id,
                                      name: item.name,
                                      equipment: item.equipmentName,
                                      muscle: item.muscleName,
                                      orderIndex: _workout.exercises.length,
                                      sets: [
                                        WorkoutSetModel(id: 's_new_1', setNumber: 1, weight: 50, reps: 10),
                                        WorkoutSetModel(id: 's_new_2', setNumber: 2, weight: 50, reps: 10),
                                        WorkoutSetModel(id: 's_new_3', setNumber: 3, weight: 50, reps: 10),
                                      ],
                                    ),
                                  );
                                });
                              },
                            );
                          },
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
        );
      },
    );
  }

  void _finishWorkout() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.surfaceSolid,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text(
          'Завершить тренировку?',
          style: TextStyle(fontWeight: FontWeight.w700, color: AppColors.textPrimary),
        ),
        content: const Text(
          'Все выполненные подходы будут сохранены в ваш дневник.',
          style: TextStyle(color: AppColors.textSecondary, fontSize: 14),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Отмена', style: TextStyle(color: AppColors.textSecondary)),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _timer?.cancel();
              Navigator.of(context).pushReplacement(
                MaterialPageRoute(
                  builder: (context) => WorkoutSummaryScreen(
                    workout: _workout,
                    totalDurationSeconds: _secondsElapsed,
                  ),
                ),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: AppColors.textOnAccent,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            child: const Text('Завершить', style: TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final minutes = (_secondsElapsed ~/ 60).toString().padLeft(2, '0');
    final seconds = (_secondsElapsed % 60).toString().padLeft(2, '0');

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.close_rounded, color: AppColors.textSecondary),
          onPressed: () {
            showDialog(
              context: context,
              builder: (context) => AlertDialog(
                backgroundColor: AppColors.surfaceSolid,
                title: const Text('Покинуть тренировку?'),
                content: const Text('Текущий прогресс будет сброшен.'),
                actions: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Остаться'),
                  ),
                  TextButton(
                    onPressed: () {
                      Navigator.pop(context);
                      Navigator.pop(context);
                    },
                    child: const Text('Выйти', style: TextStyle(color: AppColors.danger)),
                  ),
                ],
              ),
            );
          },
        ),
        title: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.timer_outlined, color: AppColors.primary, size: 18),
            const SizedBox(width: 6),
            Text(
              '$minutes:$seconds',
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
          ],
        ),
        centerTitle: true,
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: TextButton(
              onPressed: _finishWorkout,
              style: TextButton.styleFrom(
                backgroundColor: AppColors.primary.withOpacity(0.12),
                foregroundColor: AppColors.primary,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              child: const Text(
                'Завершить',
                style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
              ),
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        children: [
          // Workout Title Banner — glass card
          GlassCard(
            backgroundColor: GlassColors.glassBackgroundElevated,
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: AppColors.primary.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: const Icon(Icons.fitness_center_rounded, color: AppColors.primary, size: 22),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _workout.name,
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${_workout.exercises.length} упражнений',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // Exercises List
          ...() {
            bool firstIncompleteFound = false;
            return _workout.exercises.asMap().entries.map((entry) {
              final idx = entry.key;
              final ex = entry.value;
              final bool isCompleted = ex.sets.isNotEmpty && ex.sets.every((s) => s.isCompleted);

              bool isFirstIncomplete = false;
              if (!isCompleted && !firstIncompleteFound) {
                firstIncompleteFound = true;
                isFirstIncomplete = true;
              }

              return _buildExerciseCard(ex, idx + 1, isFirstIncomplete);
            });
          }(),

          const SizedBox(height: 16),

          // Quick Action Buttons: Presets & History (Matching Web Prototype)
          Row(
            children: [
              Expanded(
                child: GlassButton(
                  text: 'Пресеты',
                  icon: Icons.bookmark_outline_rounded,
                  isPrimary: false,
                  onPressed: _openPresetsModal,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: GlassButton(
                  text: 'История',
                  icon: Icons.history_rounded,
                  isPrimary: false,
                  onPressed: _openHistoryModal,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Add Exercise Button — glass style
          GlassButton(
            text: 'Добавить упражнение',
            icon: Icons.add_rounded,
            isPrimary: false,
            onPressed: _showAddExerciseModal,
          ),
          const SizedBox(height: 12),

          // Finish Workout Button
          GlassButton(
            text: 'Завершить тренировку',
            icon: Icons.check_circle_outline_rounded,
            isPrimary: true,
            onPressed: _finishWorkout,
          ),
          const SizedBox(height: 40),
        ],
      ),
    );
  }

  Widget _buildExerciseCard(WorkoutExerciseModel ex, int order, bool isFirstIncomplete) {
    final bool isFullyCompleted = ex.sets.isNotEmpty && ex.sets.every((s) => s.isCompleted);
    final bool isExpanded = _manuallyExpandedExerciseIds.contains(ex.id) || !isFullyCompleted;

    final cardWidget = Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GlassCard(
        padding: EdgeInsets.zero,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header (Tap to toggle expansion if completed)
            InkWell(
              onTap: isFullyCompleted
                  ? () {
                      setState(() {
                        if (_manuallyExpandedExerciseIds.contains(ex.id)) {
                          _manuallyExpandedExerciseIds.remove(ex.id);
                        } else {
                          _manuallyExpandedExerciseIds.add(ex.id);
                        }
                      });
                    }
                  : null,
              borderRadius: BorderRadius.circular(20),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: [
                    // 44x44 Technique Thumbnail with Glowing Checkmark Overlay
                    Stack(
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: AppColors.surfaceElevated,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: AppColors.borderSubtle),
                          ),
                          child: Center(
                            child: Text(
                              '$order',
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                color: AppColors.primary,
                                fontSize: 14,
                              ),
                            ),
                          ),
                        ),
                        if (isFullyCompleted)
                          Positioned.fill(
                            child: Container(
                              decoration: BoxDecoration(
                                color: const Color(0xCC0A0C10),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: const Center(
                                child: Icon(
                                  Icons.check_circle_rounded,
                                  color: Color(0xFFB8F526),
                                  size: 26,
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        ex.name,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w800,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.more_vert_rounded, color: AppColors.textTertiary, size: 20),
                      onPressed: () {},
                    ),
                  ],
                ),
              ),
            ),

            if (isExpanded) ...[
              // Sets Table Header
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  children: const [
                    SizedBox(width: 32, child: Text('СЕТ', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.textTertiary))),
                    SizedBox(width: 80, child: Text('ПРЕД.', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.textTertiary))),
                    Expanded(child: Center(child: Text('КГ', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.textTertiary)))),
                    Expanded(child: Center(child: Text('ПОВТ.', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.textTertiary)))),
                    SizedBox(width: 44, child: Center(child: Icon(Icons.check_rounded, color: AppColors.textTertiary, size: 16))),
                  ],
                ),
              ),
              const SizedBox(height: 8),

              // Sets Rows
              ...ex.sets.map((set) => _buildSetRow(ex, set)),

              // Add Set Button
              Padding(
                padding: const EdgeInsets.all(12),
                child: InkWell(
                  onTap: () => _addSet(ex),
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    decoration: BoxDecoration(
                      color: GlassColors.glassBackground,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: GlassColors.glassBorderSubtle),
                    ),
                    child: const Center(
                      child: Text(
                        '+ Добавить подход',
                        style: TextStyle(
                          color: AppColors.primary,
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );

    return FocusModeSnakeWidget(
      isFocused: isFirstIncomplete && !isFullyCompleted,
      child: cardWidget,
    );
  }

  Widget _buildSetRow(WorkoutExerciseModel ex, WorkoutSetModel set) {
    final isDone = set.isCompleted;

    return Dismissible(
      key: ValueKey(set.id),
      direction: DismissDirection.endToStart,
      onDismissed: (_) => _removeSet(ex, set),
      background: Container(
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 16),
        color: AppColors.danger.withOpacity(0.15),
        child: const Icon(Icons.delete_outline_rounded, color: AppColors.danger),
      ),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
        color: isDone ? AppColors.primary.withOpacity(0.06) : Colors.transparent,
        child: Row(
          children: [
            // Set Number
            SizedBox(
              width: 32,
              child: Container(
                width: 22,
                height: 22,
                decoration: BoxDecoration(
                  color: isDone
                      ? AppColors.primary.withOpacity(0.15)
                      : GlassColors.glassBackground,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Center(
                  child: Text(
                    '${set.setNumber}',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: isDone ? AppColors.primary : AppColors.textSecondary,
                    ),
                  ),
                ),
              ),
            ),

            // Previous
            SizedBox(
              width: 80,
              child: Text(
                set.previousInfo ?? '—',
                style: const TextStyle(
                  fontSize: 12,
                  color: AppColors.textTertiary,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),

            // Weight input
            Expanded(
              child: Container(
                height: 38,
                margin: const EdgeInsets.symmetric(horizontal: 4),
                decoration: BoxDecoration(
                  color: GlassColors.glassBackground,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: isDone
                        ? AppColors.primary.withOpacity(0.4)
                        : GlassColors.glassBorderSubtle,
                  ),
                ),
                child: TextFormField(
                  initialValue: set.weight != null ? '${set.weight!.toInt()}' : '',
                  keyboardType: TextInputType.number,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontWeight: FontWeight.w700,
                    fontSize: 14,
                  ),
                  decoration: const InputDecoration(
                    border: InputBorder.none,
                    isDense: true,
                    contentPadding: EdgeInsets.symmetric(vertical: 8),
                  ),
                  onChanged: (val) {
                    set.weight = double.tryParse(val);
                  },
                ),
              ),
            ),

            // Reps input
            Expanded(
              child: Container(
                height: 38,
                margin: const EdgeInsets.symmetric(horizontal: 4),
                decoration: BoxDecoration(
                  color: GlassColors.glassBackground,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: isDone
                        ? AppColors.primary.withOpacity(0.4)
                        : GlassColors.glassBorderSubtle,
                  ),
                ),
                child: TextFormField(
                  initialValue: set.reps != null ? '${set.reps}' : '',
                  keyboardType: TextInputType.number,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontWeight: FontWeight.w700,
                    fontSize: 14,
                  ),
                  decoration: const InputDecoration(
                    border: InputBorder.none,
                    isDense: true,
                    contentPadding: EdgeInsets.symmetric(vertical: 8),
                  ),
                  onChanged: (val) {
                    set.reps = int.tryParse(val);
                  },
                ),
              ),
            ),

            // Checkbox button
            SizedBox(
              width: 44,
              child: Center(
                child: InkWell(
                  onTap: () => _toggleSetCompletion(ex, set),
                  borderRadius: BorderRadius.circular(10),
                  child: Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: isDone ? AppColors.primary : GlassColors.glassBackground,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(
                        color: isDone ? AppColors.primary : GlassColors.glassBorderMedium,
                      ),
                    ),
                    child: Icon(
                      Icons.check_rounded,
                      color: isDone ? AppColors.textOnAccent : AppColors.textTertiary,
                      size: 20,
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
