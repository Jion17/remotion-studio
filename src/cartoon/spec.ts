import {z} from 'zod';
import {LAYER_RE} from './art';

/** Kosakata adegan. Cermin dari youtube-autopilot/src/cartoon.py (dijaga tests/test_cartoon.py). */
export const PEOPLE=['raka','sari','darmo','wati','bimo','maya','ujang','mascot'] as const;
export const POSES=['idle','talk','wave','point','think','cheer','shock','hold','drink','shrug','angry','run','sleepy','scratch','sit','nose','swat','itch'] as const;
export const MOODS=['neutral','happy','laugh','sad','angry','shock','sleepy','confused','smug','dizzy'] as const;
export const SETS=['village','city','kitchen','living_room','bedroom','classroom','lab','office','farm','beach','underwater','pond','underground','space','brain','body','skin','forest','market','sky','studio'] as const;
export const TIMES=['day','sunset','night'] as const;
export const CAMERAS=['wide','medium','close'] as const;
export const LEVELS=['ground','mid','sky'] as const;
export const PROP_MOTIONS=['none','bounce','shake','spin','float','grow','shrink','drop','pass','pulse','swim'] as const;
/** Akting pemeran utama: informasi ditunjukkan lewat tubuhnya, bukan lewat tokoh baru. */
export const ACTS=['none','drowsy','sleep','alert','happy','scared','charge','glow'] as const;
export const SIZES=['s','m','l','xl'] as const;

const cue=z.string().max(40).optional();
const x=z.number().min(-1).max(1).default(0);
export const CastSchema=z.object({
 who:z.enum(PEOPLE), x, pose:z.enum(POSES).default('idle'), mood:z.enum(MOODS).default('neutral'),
 face:z.enum(['left','right','front']).default('front'), enter:z.enum(['none','left','right']).default('none'),
 holds:z.string().max(40).optional(), says:z.string().max(40).optional(), thinks:z.string().max(40).optional(),
});
export const PropSchema=z.object({
 kind:z.string().max(40), x, level:z.enum(LEVELS).default('ground'), size:z.enum(SIZES).default('m'),
 motion:z.enum(PROP_MOTIONS).default('none'), mood:z.enum(MOODS).optional(),
 count:z.number().int().min(1).max(9).default(1), label:z.string().max(28).optional(),
 act:z.enum(ACTS).default('none'), thinks:z.string().max(40).optional(),
 flip:z.boolean().optional(),
 /** Warna badan untuk makhluk `blob`, pembeda antar zat. */
 color:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});
export const ShotSchema=z.object({
 cue, set:z.enum(SETS), time:z.enum(TIMES).default('day'), camera:z.enum(CAMERAS).default('wide'),
 target:z.string().max(40).optional(), cast:z.array(CastSchema).max(3).default([]), props:z.array(PropSchema).max(5).default([]),
});
export const ShotsSchema=z.array(ShotSchema).min(1).max(4);
/** Properti yang digambar LLM khusus untuk video ini; tiap lapis lolos tata bahasa ketat. */
export const CustomArtSchema=z.record(z.string().max(40),z.array(z.string().max(640).regex(LAYER_RE)).min(2).max(24));
export type Cast=z.infer<typeof CastSchema>;
export type Prop=z.infer<typeof PropSchema>;
export type Shot=z.infer<typeof ShotSchema>;
export type CustomArt=z.infer<typeof CustomArtSchema>;
export type Act=typeof ACTS[number];
export type Mood=typeof MOODS[number];
