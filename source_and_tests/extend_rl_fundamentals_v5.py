"""Add R5–R14 and finalize progress after every lesson has been registered."""

import json

from rl_fundamentals_content import lessons

MARKER = '/* RL fundamentals expansion · v5 · R5–R14 */'


def replace_once(text, old, new):
    count = text.count(old)
    if count != 1:
        raise ValueError(f'Expected one build anchor, found {count}: {old[:90]}')
    return text.replace(old, new, 1)


def extend_html(text):
    if MARKER in text:
        return text
    old_ids = next(line for line in text.splitlines() if line.startswith('const LEARNING_IDS ='))
    text = replace_once(text, old_ids + '\n', '')
    payload = json.dumps(lessons(), ensure_ascii=False).replace('</', '<\\/')
    registration = MARKER + '\nconst RL_FUNDAMENTALS = ' + payload + ';\n'
    registration += """{
  const anchor=LESSONS.findIndex(l=>l.id==='rl-ppo');
  if(anchor<0)throw new Error('Missing R4 anchor for RL fundamentals');
  LESSONS.splice(anchor+1,0,...RL_FUNDAMENTALS);
  const roadmap=LESSONS.find(l=>l.id==='roadmap')?.blocks.find(b=>b.t==='roadmap');
  if(roadmap)roadmap.items[1].status='Đã có: R1–R14; học thêm DP, prediction/control, DQN, actor–critic, continuous control, POMDP, shaping và evaluation trước các track chuyên sâu.';
  const ppo=LESSONS.find(l=>l.id==='rl-ppo');
  const isIndex=ppo.blocks.findIndex(b=>b.t==='mathdeep'&&b.name==='Surrogate với importance ratio');
  if(isIndex>=0)ppo.blocks[isIndex].whole='Action ratio đổi trọng số hành động trên states từ rollout cũ để tối ưu một surrogate. Nó không tự hiệu chỉnh state occupancy hay cho full-return evaluation chính xác của policy mới; đọc R14 để phân biệt với trajectory/per-decision IS.';
  if(isIndex>=0)ppo.blocks.splice(isIndex+1,0,{t:'warn',title:'Phạm vi của action ratio — đọc cùng R14',x:'Action ratio tại state từ rollout cũ không tự hiệu chỉnh state occupancy của policy mới. PPO dùng surrogate cục bộ; clipping còn thay đổi estimator. Full-return IS/PDIS cần ratio theo history và điều kiện support. Không diễn giải surrogate này là gradient/return chính xác cho policy mới ở mọi khoảng cách.'});
}

// Completion counts only quiz-bearing lessons, after HS, LS and R5–R14 registration.
// Welcome, roadmap, resources and glossary remain navigable but do not inflate progress.
const LEARNING_IDS = LESSONS.filter(l=>!l.hero&&!l.glossary&&(l.blocks||[]).some(b=>b.t==='quiz')).map(l=>l.id);
const LEARNING_SET = new Set(LEARNING_IDS);
function completedLearningCount(){return LEARNING_IDS.filter(id=>progress.has(id)).length;}

"""
    anchor = '/* ===== Learning Studio: exercise scaffolds grounded in current lesson ===== */'
    text = replace_once(text, anchor, registration + anchor)
    text = replace_once(text, 'const custom=LS_FOCUS[l.id];',
                        'const custom=l.studioPrompts||LS_FOCUS[l.id];')
    text = replace_once(text, 'completed:[...progress],',
                        'completed:[...progress].filter(id=>LEARNING_SET.has(id)),')
    text = replace_once(text, 'd.completed.filter(id=>valid.has(id))',
                        'd.completed.filter(id=>LEARNING_SET.has(id))')
    text = replace_once(text, 'function moonFrac(){ return progress.size / LEARNING_IDS.length; }',
                        'function moonFrac(){ return LEARNING_IDS.length ? completedLearningCount() / LEARNING_IDS.length : 0; }')
    text = replace_once(text, '${progress.size}/${LEARNING_IDS.length} chương',
                        '${completedLearningCount()}/${LEARNING_IDS.length} chương')
    text = replace_once(text, "  if(id==='glossary')return;",
                        '  if(!LEARNING_SET.has(id))return;')
    return text
