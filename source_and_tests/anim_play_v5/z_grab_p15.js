/* Tay nắm trên hình phẳng: lần ôn cuối cùng, kéo từ ngày 14 về ngay trong ngày đầu. */
Object.assign(ANIM_PLAY.spacing, {grab: [{k: 'm', c: 'g', r: 6, label: 'Lần ôn cuối cùng', at: v => v.m === 'n' ? null : [45 + (v.m === 's' ? 14 : .4) / 30 * 325, 30], to: x => x > 120 ? 's' : 'c'}]});
