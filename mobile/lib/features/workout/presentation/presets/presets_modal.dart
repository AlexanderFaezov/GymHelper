import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import '../../data/preset_model.dart';
import '../../data/preset_repository.dart';
import 'create_edit_preset_screen.dart';

class PresetsModal extends StatefulWidget {
  final Function(WorkoutPresetModel)? onSelectPreset;
  final bool isEmbedded;

  const PresetsModal({
    super.key,
    this.onSelectPreset,
    this.isEmbedded = false,
  });

  @override
  State<PresetsModal> createState() => _PresetsModalState();
}

class _PresetsModalState extends State<PresetsModal> {
  final PresetRepository _repository = PresetRepository();
  List<WorkoutPresetModel> _presets = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadPresets();
  }

  Future<void> _loadPresets() async {
    setState(() => _isLoading = true);
    final list = await _repository.getPresets();
    if (mounted) {
      setState(() {
        _presets = list;
        _isLoading = false;
      });
    }
  }

  Future<void> _openCreateScreen() async {
    final result = await Navigator.push<bool>(
      context,
      MaterialPageRoute(
        builder: (_) => const CreateEditPresetScreen(),
      ),
    );

    if (result == true) {
      _loadPresets();
    }
  }

  Future<void> _openEditScreen(WorkoutPresetModel preset) async {
    final result = await Navigator.push<bool>(
      context,
      MaterialPageRoute(
        builder: (_) => CreateEditPresetScreen(presetToEdit: preset),
      ),
    );

    if (result == true) {
      _loadPresets();
    }
  }

  Future<void> _confirmDelete(WorkoutPresetModel preset) async {
    final bool? confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.cardBackground,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text('Удалить пресет?', style: TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w700)),
        content: Text(
          'Вы действительно хотите удалить пресет "${preset.name}"?',
          style: const TextStyle(color: AppColors.textSecondary),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Отмена', style: TextStyle(color: AppColors.textSecondary)),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Удалить', style: TextStyle(color: AppColors.error, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      await _repository.deletePreset(preset.id);
      _loadPresets();
    }
  }

  @override
  Widget build(BuildContext context) {
    final content = Column(
      children: [
        if (!widget.isEmbedded) ...[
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
        ] else ...[
          const SizedBox(height: 52),
        ],

        // Header
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Пресеты тренировок',
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary,
                      letterSpacing: -0.3,
                    ),
                  ),
                  SizedBox(height: 2),
                  Text(
                    'Быстрый запуск сохранённых программ',
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
              if (!widget.isEmbedded)
                GlassCard(
                  padding: const EdgeInsets.all(8),
                  borderRadius: 12,
                  onTap: () => Navigator.pop(context),
                  child: const Icon(Icons.close_rounded, color: AppColors.textSecondary, size: 20),
                ),
            ],
          ),
        ),
          const SizedBox(height: 16),

          // Content List
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
                : _presets.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const Icon(Icons.bookmark_border_rounded, color: AppColors.textSecondary, size: 48),
                            const SizedBox(height: 12),
                            const Text(
                              'У вас пока нет созданных пресетов',
                              style: TextStyle(color: AppColors.textSecondary, fontSize: 16),
                            ),
                            const SizedBox(height: 16),
                            GlassButton(
                              text: 'Создать первый пресет',
                              icon: Icons.add_rounded,
                              onPressed: _openCreateScreen,
                            ),
                          ],
                        ),
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                        itemCount: _presets.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 14),
                        itemBuilder: (context, index) {
                          final preset = _presets[index];
                          return _buildPresetCard(preset);
                        },
                      ),
          ),

          // Bottom Action
          Padding(
            padding: const EdgeInsets.all(20),
            child: GlassButton(
              text: 'Добавить пресет',
              icon: Icons.add_rounded,
              onPressed: _openCreateScreen,
            ),
          ),
        ],
      );

    if (widget.isEmbedded) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: content,
      );
    }

    return Container(
      height: MediaQuery.of(context).size.height * 0.85,
      decoration: const BoxDecoration(
        color: AppColors.background,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: content,
    );
  }

  Widget _buildPresetCard(WorkoutPresetModel preset) {
    final totalSets = preset.exercises.fold<int>(0, (sum, ex) => sum + ex.sets.length);
    final double totalTonnage = preset.exercises.fold<double>(0.0, (sum, ex) {
      return sum + ex.sets.fold<double>(0.0, (sSum, set) => sSum + (set.weight * set.reps));
    });

    final String tonnageFormatted = totalTonnage > 0
        ? (totalTonnage >= 1000
            ? '${(totalTonnage / 1000).toStringAsFixed(1)} т'
            : '${totalTonnage.round()} кг')
        : '0 кг';

    return GlassCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  preset.name,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                    letterSpacing: -0.3,
                  ),
                ),
              ),
              PopupMenuButton<String>(
                icon: const Icon(Icons.more_vert_rounded, color: AppColors.textSecondary, size: 20),
                color: AppColors.cardBackground,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                onSelected: (val) {
                  if (val == 'edit') {
                    _openEditScreen(preset);
                  } else if (val == 'delete') {
                    _confirmDelete(preset);
                  }
                },
                itemBuilder: (ctx) => [
                  const PopupMenuItem(
                    value: 'edit',
                    child: Row(
                      children: [
                        Icon(Icons.edit_outlined, color: AppColors.primary, size: 18),
                        SizedBox(width: 10),
                        Text('Редактировать', style: TextStyle(color: AppColors.textPrimary)),
                      ],
                    ),
                  ),
                  const PopupMenuItem(
                    value: 'delete',
                    child: Row(
                      children: [
                        Icon(Icons.delete_outline_rounded, color: AppColors.error, size: 18),
                        SizedBox(width: 10),
                        Text('Удалить пресет', style: TextStyle(color: AppColors.error)),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 8),

          // Chips info (exercises, sets, tonnage)
          Row(
            children: [
              _buildChip(Icons.fitness_center_rounded, '${preset.exercises.length} упр.'),
              const SizedBox(width: 8),
              _buildChip(Icons.format_list_bulleted_rounded, '$totalSets подходов'),
              const SizedBox(width: 8),
              _buildChip(Icons.bolt_rounded, 'Тоннаж: $tonnageFormatted', isAccent: true),
            ],
          ),
          const SizedBox(height: 12),

          // Exercise names
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: preset.exercises.map((ex) {
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.primary.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  ex.name,
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.primary,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 16),

          // Load button
          GlassButton(
            text: 'Загрузить в тренировку',
            icon: Icons.play_arrow_rounded,
            onPressed: () {
              Navigator.pop(context);
              if (widget.onSelectPreset != null) {
                widget.onSelectPreset!(preset);
              }
            },
          ),
        ],
      ),
    );
  }

  Widget _buildChip(IconData icon, String text, {bool isAccent = false}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: isAccent ? AppColors.primary.withOpacity(0.08) : GlassColors.glassBackground,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: isAccent ? AppColors.primary.withOpacity(0.25) : GlassColors.glassBorderSubtle),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, color: isAccent ? AppColors.primary : AppColors.textSecondary, size: 13),
          const SizedBox(width: 4),
          Text(
            text,
            style: TextStyle(
              color: isAccent ? AppColors.primary : AppColors.textSecondary,
              fontSize: 12,
              fontWeight: isAccent ? FontWeight.w700 : FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}
