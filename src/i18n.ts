export type Lang = "en" | "fr";

export const LANGS: { key: Lang; label: string }[] = [
  { key: "en", label: "EN" },
  { key: "fr", label: "FR" },
];

const en: Record<string, string> = {
  tabs_browse: "Browse",
  tabs_quiz: "Quiz",
  tabs_saved: "Saved",
  tabs_settings: "Settings",

  gallery_title: "Collection",
  gallery_search: "Search painting or painter…",
  gallery_empty: "No paintings match your search.",

  detail_back: "‹ Back",
  detail_save: "Save to a collection",
  detail_remove_from: "Remove from {name}",
  detail_in_collections: "In: {names}",
  detail_credit: "Public domain · {source}",

  painter_know_more: "Know more on Wikipedia →",
  painter_no_bio: "No biography available yet — read the full article on Wikipedia.",

  quiz_title: "Quiz",
  quiz_mode: "Mode",
  mode_round: "Round",
  mode_streak: "Survie",
  mode_desc_round: "A fixed-length round: answer Sprint (10), Semi (20) or Marathon (40) questions.",
  mode_desc_streak: "Survie: answer as many as you can in a row — one mistake and your streak drops back to zero.",
  quiz_difficulty: "Difficulty",
  quiz_movement: "Movement",
  quiz_country: "Country",
  quiz_available: "{n} paintings available",
  quiz_start: "Start round",
  new_round: "New round",
  res_perfect: "🎉 Flawless — not a single mistake!",
  res_great: "🏆 Great game!",
  res_good: "👍 Well played",
  res_meh: "🙂 Could be better",
  res_poop: "💩 Ouch. The paintings are crying.",
  res_streak: "Best streak: {n} 🔥",
  quiz_not_enough: "Not enough paintings — widen filters",
  level_small: "Easy",
  level_medium: "Medium",
  level_hard: "Hard",
  quiz_questions: "Questions",
  level_easy_desc: "famous painters, distractors from other movements",
  level_medium_desc: "well-known painters, mixed distractors",
  level_hard_desc: "rarer painters, same-movement distractors",

  quiz_round_complete: "Round complete",
  quiz_score: "{s} pts · {p}% accuracy",
  quiz_back_to_setup: "Back to setup",
  quiz_correct: "Correct!",
  quiz_it_was: "It was {name}",
  quiz_next: "Next question",
  quiz_see_results: "See results",

  saved_title: "Saved",
  saved_new: "＋ New collection",
  saved_create: "Create",
  saved_cancel: "Cancel",
  saved_count: "{n} paintings",
  saved_delete: "Delete collection",
  saved_empty: "No collections yet — save a painting from its detail page.",
  saved_remove_hint: "Tap ✕ on a painting to remove it from this collection",

  picker_title: "Save to collection",
  picker_new_ph: "New collection name…",

  settings_title: "Settings",
  settings_language: "Language",
  settings_dark: "Dark mode",

  welcome_tag: "Browse & quiz public-domain paintings",

  quiz_scores: "🏆 Best scores",
  scores_title: "Best scores",
  scores_empty: "No games yet — play a round!",
  scores_round_detail: "{s} / {t} pts",
  scores_best_streak: "{n} 🔥",
};

const fr: Record<string, string> = {
  tabs_browse: "Parcourir",
  tabs_quiz: "Quiz",
  tabs_saved: "Enregistrés",
  tabs_settings: "Réglages",

  gallery_title: "Collection",
  gallery_search: "Rechercher un tableau ou un peintre…",
  gallery_empty: "Aucun tableau ne correspond à votre recherche.",

  detail_back: "‹ Retour",
  detail_save: "Enregistrer dans une collection",
  detail_remove_from: "Retirer de {name}",
  detail_in_collections: "Dans : {names}",
  detail_credit: "Domaine public · {source}",

  painter_know_more: "En savoir plus sur Wikipédia →",
  painter_no_bio: "Pas encore de biographie — lisez l'article complet sur Wikipédia.",

  quiz_title: "Quiz",
  quiz_mode: "Mode",
  mode_round: "Manche",
  mode_streak: "Survie",
  mode_desc_round: "Manche d'une longueur fixe : répondez à Sprint (10), Semi (20) ou Marathon (40) questions.",
  mode_desc_streak: "Survie : enchaînez les bonnes réponses — une erreur et la série retombe à zéro.",
  quiz_difficulty: "Difficulté",
  quiz_movement: "Mouvement",
  quiz_country: "Pays",
  quiz_available: "{n} tableaux disponibles",
  quiz_start: "Lancer la manche",
  new_round: "Nouvelle manche",
  res_perfect: "🎉 Sans-faute — pas une seule erreur !",
  res_great: "🏆 Belle partie !",
  res_good: "👍 Bien joué",
  res_meh: "🙂 Peut mieux faire",
  res_poop: "💩 Aïe. Les tableaux pleurent.",
  res_streak: "Meilleure série : {n} 🔥",
  quiz_not_enough: "Pas assez de tableaux — élargissez les filtres",
  level_small: "Facile",
  level_medium: "Moyen",
  level_hard: "Difficile",
  quiz_questions: "Questions",
  level_easy_desc: "peintres célèbres, distracteurs d'autres mouvements",
  level_medium_desc: "peintres connus, distracteurs mixtes",
  level_hard_desc: "peintres plus rares, distracteurs du même mouvement",

  quiz_round_complete: "Manche terminée",
  quiz_score: "{s} pts · {p} % de réussite",
  quiz_back_to_setup: "Retour aux réglages",
  quiz_correct: "Correct !",
  quiz_it_was: "C'était {name}",
  quiz_next: "Question suivante",
  quiz_see_results: "Voir les résultats",

  saved_title: "Enregistrés",
  saved_new: "＋ Nouvelle collection",
  saved_create: "Créer",
  saved_cancel: "Annuler",
  saved_count: "{n} tableaux",
  saved_delete: "Supprimer la collection",
  saved_empty: "Aucune collection — enregistrez un tableau depuis sa fiche.",
  saved_remove_hint: "Touchez ✕ sur un tableau pour le retirer de cette collection",

  picker_title: "Enregistrer dans",
  picker_new_ph: "Nom de la nouvelle collection…",

  settings_title: "Réglages",
  settings_language: "Langue",
  settings_dark: "Mode sombre",

  welcome_tag: "Parcourez et quizzez des tableaux du domaine public",

  quiz_scores: "🏆 Meilleurs scores",
  scores_title: "Meilleurs scores",
  scores_empty: "Aucune partie pour l'instant — lancez une manche !",
  scores_round_detail: "{s} / {t} pts",
  scores_best_streak: "{n} 🔥",
};

const STRINGS: Record<Lang, Record<string, string>> = { en, fr };

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let s = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
