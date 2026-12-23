# UTS-P01 ART-R01 — secondary cast regression correction
Owner feedback: SpongeBob remained stable, but other characters regressed versus recent published builds.
Root cause: 0.5.0 introduced slice/cast.js reinterpretations instead of the existing published Crew.
Decision: restore Crew.diver as source of truth for all cast, including portraits; preserve 0.5–0.7 experimental renderer at commit f51940910ffedba0f1662add4e45cbeb2eea76c5 and leave all archived/published files untouched.
Source comparison: production art/crew.js and art/pilot-sprite.js exactly match the contents in the latest published stage-3-rebuild preview (gh-pages). The existing pilot PNG is not modified by this change.
Secondary scale uses established published proportions: Patrick 1.05, Squidward 1, Krabs 1.17, Sandy 1; Gary unchanged. These are selected from prior stage 1/2 render calls to fit current scenes; they are not a redesign. SpongeBob in-world rendering stays unchanged.
Browser QA: 36 exact RGBA comparisons (6 cast × 3 poses × 2 facings) of the restored adapter against canonical Crew, visible-pixel checks, and cast lineup screenshot; checks pending new workflow. This proves faithful rendering at matched parameters, not subjective quality or correctness of every scene composition. Full route and browser regression checks remain enabled.
No external AI tool used. No changes to main or gh-pages.
