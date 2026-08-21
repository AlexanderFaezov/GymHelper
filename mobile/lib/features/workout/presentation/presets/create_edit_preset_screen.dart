import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import '../../../exercises/data/exercise_model.dart';
import '../../data/preset_model.dart';
import '../../data/preset_repository.dart';
import 'exercise_picker_modal.dart';

class CreateEditPresetScreen extends StatefulWidget {
  final WorkoutPresetModel? presetToEdit;

  const CreateEditPresetScreen({
    super.key,
    this.presetToEdit,
  });

  @override
  State<CreateEditPresetScreen> createState() => _CreateEditPresetScreenState();
}

class _CreateEditPresetScreenState extends State<CreateEditPresetScreen> {
  final PresetRepository _repository = PresetRepository();
  late TextEditingController _nameController;
  final List<PresetExerciseModel> _exercises = [];
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController(
      text: widget.presetToEdit?.name ?? '',
    );

    if (widget.presetToEdit != null) {
      for (final ex in widget.presetToEdit!.exercises) {
        _exercises.add(
          PresetExerciseModel(
            id: ex.id,
            exerciseId: ex.exerciseId,
            name: ex.name,
            equipment: ex.equipment,
            muscle: ex.muscle,
            orderIndex: ex.orderIndex,
            sets: ex.sets
                .map((s) => PresetSetModel(
                      id: s.id,
                      setNumber: s.setNumber,
                      weight: s.weight,
                      reps: s.reps,
                      setType: s.setType,
                    ))
                .toList(),
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    super.dispose();
  }

  Future<void> _openExercisePicker() async {
    final List<ExerciseModel>? selected = await showModalBottomSheet<List<ExerciseModel>>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => const ExercisePickerModal(),
    );

    if (selected != null && selected.isNotEmpty) {
      setState(() {
        for (final ex in selected) {
          final newExIndex = _exercises.length;
          _exercises.add(
            PresetExerciseModel(
              id: 'pe_${DateTime.now().microsecondsSinceEpoch}_$newExIndex',
              exerciseId: ex.id,
              name: ex.name,
              equipment: ex.equipmentName,
              muscle: ex.muscleName,
              orderIndex: newExIndex,
              sets: [
                PresetSetModel(id: 'ps_${DateTime.now().microsecondsSinceEpoch}_1', setNumber: 1, weight: 60, reps: 10),
                PresetSetModel(id: 'ps_${DateTime.now().microsecondsSinceEpoch}_2', setNumber: 2, weight: 60, reps: 10),
                PresetSetModel(id: 'ps_${DateTime.now().microsecondsSinceEpoch}_3', setNumber: 3, weight: 60, reps: 10),
              ],
            ),
          );
        }
      });
    }
  }

  void _addSetToExercise(PresetExerciseModel ex) {
    setState(() {
      final nextSetNum = ex.sets.length + 1;
      final lastSet = ex.sets.isNotEmpty ? ex.sets.last : null;
      ex.sets.add(
        PresetSetModel(
          id: 'ps_${DateTime.now().microsecondsSinceEpoch}_$nextSetNum',
          setNumber: nextSetNum,
          weight: lastSet?.weight ?? 60,
          reps: lastSet?.reps ?? 10,
        ),
      );
    });
  }

  void _removeSetFromExercise(PresetExerciseModel ex, int setIndex) {
    setState(() {
      ex.sets.removeAt(setIndex);
      for (int i = 0; i < ex.sets.length; i++) {
        ex.sets[i].setNumber = i + 1;
      }
    });
  }

  void _removeExercise(int exIndex) {
    setState(() {
      _exercises.removeAt(exIndex);
      for (int i = 0; i < _exercises.length; i++) {
        _exercises[i].orderIndex = i;
      }
    });
  }

  Future<void> _savePreset() async {
    final title = _nameController.text.trim();
    if (title.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Пожалуйста, введите название пресета')),
      );
      return;
    }

    if (_exercises.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Добавьте хотя бы одно упражнение в пресет')),
      );
      return;
    }

    setState(() => _isSaving = true);

    final preset = WorkoutPresetModel(
      id: widget.presetToEdit?.id ?? 'preset_${DateTime.now().millisecondsSinceEpoch}',
      name: title,
      createdAt: widget.presetToEdit?.createdAt ?? DateTime.now(),
      exercises: _exercises,
    );

    await _repository.savePreset(preset);

    if (mounted) {
      Navigator.pop(context, true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEditing = widget.presetToEdit != null;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text(
          isEditing ? 'Редактирование пресета' : 'Новый пресет',
          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18),
        ),
        actions: [
          TextButton(
            onPressed: _isSaving ? null : _savePreset,
            child: _isSaving
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.primary),
                  )
                : const Text(
                    'Сохранить',
                    style: TextStyle(
                      color: AppColors.primary,
                      fontWeight: FontWeight.w700,
                      fontSize: 16,
                    ),
                  ),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Title input
            const Text(
              'Название пресета',
              style: TextStyle(
                color: AppColors.textSecondary,
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 8),
            GlassCard(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
              child: TextField(
                controller: _nameController,
                style: const TextStyle(color: AppColors.textPrimary, fontSize: 18, fontWeight: FontWeight.w600),
                decoration: const InputDecoration(
                  hintText: 'Например: День груди и трицепса',
                  hintStyle: TextStyle(color: AppColors.textSecondary, fontSize: 16),
                  border: InputBorder.none,
                ),
              ),
            ),
            const SizedBox(height: 24),

            // Exercises section header
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Упражнения (${_exercises.length})',
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                TextButton.icon(
                  onPressed: _openExercisePicker,
                  icon: const Icon(Icons.add_rounded, color: AppColors.primary, size: 20),
                  label: const Text(
                    'Добавить',
                    style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Exercises list
            if (_exercises.isEmpty)
              GlassCard(
                padding: const EdgeInsets.all(24),
                child: Center(
                  child: Column(
                    children: [
                      const Icon(Icons.fitness_center_rounded, color: AppColors.textSecondary, size: 40),
                      const SizedBox(height: 12),
                      const Text(
                        'В этом пресете пока нет упражнений',
                        style: TextStyle(color: AppColors.textSecondary, fontSize: 15),
                      ),
                      const SizedBox(height: 16),
                      GlassButton(
                        text: 'Выбрать упражнения',
                        icon: Icons.add_rounded,
                        onPressed: _openExercisePicker,
                      ),
                    ],
                  ),
                ),
              )
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _exercises.length,
                separatorBuilder: (_, __) => const SizedBox(height: 16),
                itemBuilder: (context, exIndex) {
                  final ex = _exercises[exIndex];
                  return _buildExerciseCard(ex, exIndex);
                },
              ),
            const SizedBox(height: 30),
          ],
        ),
      ),
    );
  }

  Widget _buildExerciseCard(PresetExerciseModel ex, int exIndex) {
    return GlassCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header: Name & Delete Button
          Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: AppColors.primary.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Center(child: Text('🏋️', style: TextStyle(fontSize: 18))),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      ex.name,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    if (ex.muscle != null || ex.equipment != null)
                      Text(
                        '${ex.muscle ?? ''} ${ex.equipment != null ? '• ${ex.equipment}' : ''}',
                        style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
                      ),
                  ],
                ),
              ),
              IconButton(
                icon: const Icon(Icons.delete_outline_rounded, color: AppColors.error, size: 20),
                onPressed: () => _removeExercise(exIndex),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Table Headers
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 4),
            child: Row(
              children: [
                SizedBox(width: 32, child: Text('Сет', style: TextStyle(color: AppColors.textSecondary, fontSize: 12))),
                Expanded(child: Text('Вес (кг)', textAlign: TextAlign.center, style: TextStyle(color: AppColors.textSecondary, fontSize: 12))),
                Expanded(child: Text('Повторения', textAlign: TextAlign.center, style: TextStyle(color: AppColors.textSecondary, fontSize: 12))),
                SizedBox(width: 32),
              ],
            ),
          ),
          const SizedBox(height: 6),

          // Sets list
          ...ex.sets.asMap().entries.map((entry) {
            final setIndex = entry.key;
            final setItem = entry.value;

            return Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  // Set Number
                  SizedBox(
                    width: 32,
                    child: Text(
                      '${setItem.setNumber}',
                      style: const TextStyle(
                        color: AppColors.textPrimary,
                        fontWeight: FontWeight.w700,
                        fontSize: 14,
                      ),
                    ),
                  ),

                  // Weight controls
                  Expanded(
                    child: Container(
                      height: 36,
                      decoration: BoxDecoration(
                        color: GlassColors.glassBackground,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: GlassColors.glassBorderSubtle),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          InkWell(
                            onTap: () {
                              setState(() {
                                setItem.weight = (setItem.weight - 2.5).clamp(0.0, 500.0);
                              });
                            },
                            child: const Padding(
                              padding: EdgeInsets.symmetric(horizontal: 6),
                              child: Icon(Icons.remove, size: 16, color: AppColors.textSecondary),
                            ),
                          ),
                          Text(
                            '${setItem.weight.toStringAsFixed(setItem.weight % 1 == 0 ? 0 : 1)} кг',
                            style: const TextStyle(
                              color: AppColors.textPrimary,
                              fontWeight: FontWeight.w600,
                              fontSize: 13,
                            ),
                          ),
                          InkWell(
                            onTap: () {
                              setState(() {
                                setItem.weight += 2.5;
                              });
                            },
                            child: const Padding(
                              padding: EdgeInsets.symmetric(horizontal: 6),
                              child: Icon(Icons.add, size: 16, color: AppColors.textSecondary),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),

                  // Reps controls
                  Expanded(
                    child: Container(
                      height: 36,
                      decoration: BoxDecoration(
                        color: GlassColors.glassBackground,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: GlassColors.glassBorderSubtle),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          InkWell(
                            onTap: () {
                              setState(() {
                                setItem.reps = (setItem.reps - 1).clamp(1, 200);
                              });
                            },
                            child: const Padding(
                              padding: EdgeInsets.symmetric(horizontal: 6),
                              child: Icon(Icons.remove, size: 16, color: AppColors.textSecondary),
                            ),
                          ),
                          Text(
                            '${setItem.reps}',
                            style: const TextStyle(
                              color: AppColors.textPrimary,
                              fontWeight: FontWeight.w600,
                              fontSize: 13,
                            ),
                          ),
                          InkWell(
                            onTap: () {
                              setState(() {
                                setItem.reps += 1;
                              });
                            },
                            child: const Padding(
                              padding: EdgeInsets.symmetric(horizontal: 6),
                              child: Icon(Icons.add, size: 16, color: AppColors.textSecondary),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 4),

                  // Delete set button
                  SizedBox(
                    width: 32,
                    child: IconButton(
                      icon: const Icon(Icons.close_rounded, size: 16, color: AppColors.textSecondary),
                      onPressed: () => _removeSetFromExercise(ex, setIndex),
                    ),
                  ),
                ],
              ),
            );
          }),
          const SizedBox(height: 8),

          // Add set button
          Center(
            child: TextButton.icon(
              onPressed: () => _addSetToExercise(ex),
              icon: const Icon(Icons.add_rounded, size: 16, color: AppColors.primary),
              label: const Text(
                '+ Подход',
                style: TextStyle(color: AppColors.primary, fontSize: 13, fontWeight: FontWeight.w600),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
