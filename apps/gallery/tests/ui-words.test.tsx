import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const words = {
  "en-US": {
    weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
    names: [
      "Sunday",
      "Previous month",
      "Next month",
      "One, done",
      "Two, current",
      "Three, upcoming",
      "Resize",
      "Close Readme",
      "Clear",
    ],
  },
  "zh-CN": {
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    names: [
      "星期日",
      "上个月",
      "下个月",
      "One，已完成",
      "Two，进行中",
      "Three，待开始",
      "调整大小",
      "关闭Readme",
      "清除",
    ],
  },
  "fr-FR": {
    weekdays: ["di", "lu", "ma", "me", "je", "ve", "sa"],
    names: [
      "dimanche",
      "Mois précédent",
      "Mois suivant",
      "Redimensionner",
      "Fermer Readme",
      "Effacer",
    ],
  },
};

for (const [locale, { weekdays, names }] of Object.entries(words)) {
  test(`Parts name themselves in the app's language: ${locale}`, async () => {
    const app = await openGallery("./ui-words.fixture.tsx", { locale, platform: "macos" });
    for (const day of weekdays) expect(app.texts()).toContain(day);
    for (const name of names)
      if (!app.shows(`label:${name}`)) throw new Error(`nothing is named ${name}`);
  });
}
