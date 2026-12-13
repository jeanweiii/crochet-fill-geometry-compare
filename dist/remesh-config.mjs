// Keep stitch restrictions in the generator, rather than relabeling hdc/ss as sc.
export function buildRemeshConfig(defaults, settings, stitchLength) {
  const {stitch_policy = 'prefer_sc', seed_mode, ...overrides} = settings;
  const config = {...defaults, ...overrides, auto_l:false, l:stitchLength};
  config.seed_mode = seed_mode === 'magic_ring' ? 'point' : (seed_mode || defaults.seed_mode);
  if (stitch_policy === 'single') {
    Object.assign(config, {
      slip_allowed:false,
      coef_dec_default:1, coef_sc_default:1, coef_inc_default:1,
      priority_forced_closure:['chosen',[0,1]],
      priority_normal:['chosen',[1,1],[2,1],[0,1]],
      priority_closing:[[0,1],[1,1],'chosen',[2,1]],
      priority_rewrite:[[1,1]]
    });
  }
  if (stitch_policy === 'prefer_sc') {
    Object.assign(config, {
      slip_allowed:false,
      coef_dec_default:1, coef_sc_default:1, coef_inc_default:1,
      priority_forced_closure:['chosen',[0,1],[0,1.5]],
      priority_normal:['chosen',[1,1],[2,1],[0,1]],
      priority_closing:[[0,1],[1,1],'chosen',[0,1.5],[2,1]],
      priority_rewrite:[[1,1],[1,1.5]]
    });
  }
  return config;
}
