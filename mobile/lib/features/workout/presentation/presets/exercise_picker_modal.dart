import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import '../../../exercises/data/exercise_model.dart';
import '../../../exercises/data/exercises_repository.dart';

class ExercisePickerModal extends StatefulWidget {
  const ExercisePickerModal({super.key});

  @override
  State<ExercisePickerModal> createState() => _ExercisePickerModalState();
}

class _ExercisePickerModalState extends State<ExercisePickerModal> {
  final ExercisesRepository _repository = ExercisesRepository();
  final TextEditingController _searchController = TextEditingController();
  List<ExerciseModel> _exercises = [];
  final List<ExerciseModel> _selected = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchExercises();
  }

  Future<void> _fetchExercises([String? query]) async {
    setState(() => _isLoading = true);
    try {
      final list = await _repository.getExercises(search: query);
      if (mounted) {
        setState(() {
          _exercises = list.isNotEmpty ? list : _getFallbackExercises(query);
          _isLoading = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _exercises = _getFallbackExercises(query);
          _isLoading = false;
        });
      }
    }
  }

  List<ExerciseModel> _getFallbackExercises(String? query) {
    final fallbacks = [
      ExerciseModel(
        id: 'ex_1',
        name: 'Жим штанги лёжа',
        difficulty: 'MEDIUM',
        exerciseType: 'STRENGTH',
        equipment: 'BARBELL',
        isSystem: true,
        primaryMuscles: ['Грудь'],
      ),
      ExerciseModel(
        id: 'ex_2',
        name: 'Жим гантелей на наклонной',
        difficulty: 'MEDIUM',
        exerciseType: 'STRENGTH',
        equipment: 'DUMBBELL',
        isSystem: true,
        primaryMuscles: ['Грудь'],
      ),
      ExerciseModel(
        id: 'ex_3',
        name: 'Армейский жим стоя',
        difficulty: 'MEDIUM',
        exerciseType: 'STRENGTH',
        equipment: 'BARBELL',
        isSystem: true,
        primaryMuscles: ['Плечи'],
      ),
      ExerciseModel(
        id: 'ex_4',
        name: 'Подтягивания широким хватом',
        difficulty: 'MEDIUM',
        exerciseType: 'STRENGTH',
        equipment: 'BODYWEIGHT',
        isSystem: true,
        primaryMuscles: ['Спина'],
      ),
      ExerciseModel(
        id: 'ex_5',
        name: 'Тяга штанги в наклоне',
        difficulty: 'MEDIUM',
        exerciseType: 'STRENGTH',
        equipment: 'BARBELL',
        isSystem: true,
        primaryMuscles: ['Спина'],
      ),
      ExerciseModel(
        id: 'ex_6',
        name: 'Приседания со штангой',
        difficulty: 'HARD',
        exerciseType: 'STRENGTH',
        equipment: 'BARBELL',
        isSystem: true,
        primaryMuscles: ['Квадрицепс'],
      ),
      ExerciseModel(
        id: 'ex_7',
        name: 'Румынская тяга гантелей',
        difficulty: 'MEDIUM',
        exerciseType: 'STRENGTH',
        equipment: 'DUMBBELL',
        isSystem: true,
        primaryMuscles: ['Бицепс бедра'],
      ),
      ExerciseModel(
        id: 'ex_8',
        name: 'Подъём штанги на бицепс',
        difficulty: 'EASY',
        exerciseType: 'STRENGTH',
        equipment: 'BARBELL',
        isSystem: true,
        primaryMuscles: ['Бицепс'],
      ),
      ExerciseModel(
        id: 'ex_9',
        name: 'Разгибания на блоке (Трицепс)',
        difficulty: 'EASY',
        exerciseType: 'STRENGTH',
        equipment: 'CABLE',
        isSystem: true,
        primaryMuscles: ['Трицепс'],
      ),
      ExerciseModel(
        id: 'ex_10',
        name: 'Скручивания на пресс',
        difficulty: 'EASY',
        exerciseType: 'STRENGTH',
        equipment: 'BODYWEIGHT',
        isSystem: true,
        primaryMuscles: ['Пресс'],
      ),
    ];

    if (query != null && query.trim().isNotEmpty) {
      final q = query.trim().toLowerCase();
      return fallbacks.where((e) => e.name.toLowerCase().contains(q) || e.muscleName.toLowerCase().contains(q)).toList();
    }
    return fallbacks;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      height: MediaQuery.of(context).size.height * 0.85,
      decoration: const BoxDecoration(
        color: AppColors.cardBackground,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: Column(
        children: [
          // Drag handle
          const SizedBox(height: 12),
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: AppColors.textSecondary.withOpacity(0.3),
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(height: 16),

          // Header
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Выбор упражнений',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('Отмена', style: TextStyle(color: AppColors.textSecondary)),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // Search Box
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: TextField(
              controller: _searchController,
              onChanged: (val) => _fetchExercises(val),
              style: const TextStyle(color: AppColors.textPrimary),
              decoration: InputDecoration(
                hintText: 'Поиск по названию или мышцам...',
                hintStyle: TextStyle(color: AppColors.textSecondary.withOpacity(0.6)),
                prefixIcon: const Icon(Icons.search_rounded, color: AppColors.textSecondary),
                filled: true,
                fillColor: GlassColors.glassBackground,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                  borderSide: BorderSide(color: GlassColors.glassBorderSubtle),
                ),
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              ),
            ),
          ),
          const SizedBox(height: 16),

          // Exercises List
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
                : _exercises.isEmpty
                    ? const Center(
                        child: Text(
                          'Упражнения не найдены',
                          style: TextStyle(color: AppColors.textSecondary),
                        ),
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                        itemCount: _exercises.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 10),
                        itemBuilder: (context, index) {
                          final item = _exercises[index];
                          final isSelected = _selected.any((e) => e.id == item.id);

                          return GlassCard(
                            padding: const EdgeInsets.all(14),
                            onTap: () {
                              setState(() {
                                if (isSelected) {
                                  _selected.removeWhere((e) => e.id == item.id);
                                } else {
                                  _selected.add(item);
                                }
                              });
                            },
                            child: Row(
                              children: [
                                Container(
                                  width: 42,
                                  height: 42,
                                  decoration: BoxDecoration(
                                    color: AppColors.primary.withOpacity(0.12),
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Center(
                                    child: Text(
                                      item.emoji,
                                      style: const TextStyle(fontSize: 20),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        item.name,
                                        style: const TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w600,
                                          color: AppColors.textPrimary,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        '${item.muscleName} • ${item.equipmentName}',
                                        style: const TextStyle(
                                          fontSize: 13,
                                          color: AppColors.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                Checkbox(
                                  value: isSelected,
                                  activeColor: AppColors.primary,
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(5)),
                                  onChanged: (val) {
                                    setState(() {
                                      if (val == true) {
                                        _selected.add(item);
                                      } else {
                                        _selected.removeWhere((e) => e.id == item.id);
                                      }
                                    });
                                  },
                                ),
                              ],
                            ),
                          );
                        },
                      ),
          ),

          // Bottom CTA
          Padding(
            padding: const EdgeInsets.all(20),
            child: GlassButton(
              text: _selected.isEmpty ? 'Выберите упражнения' : 'Добавить (${_selected.length})',
              icon: Icons.check_circle_rounded,
              onPressed: _selected.isEmpty
                  ? null
                  : () {
                      Navigator.pop(context, _selected);
                    },
            ),
          ),
        ],
      ),
    );
  }
}
