import { t, type DeclarationContent } from "intlayer";

const footerContent = {
  key: "footer",
  content: {
    copyright: t({
      en: "snomiao. All rights reserved.",
      zh: "雪喵。保留所有权利。",
      "zh-Hant": "雪喵。保留所有權利。",
      ja: "snomiao。全著作権所有。",
      ko: "snomiao. 모든 권리 보유.",
      es: "snomiao. Todos los derechos reservados.",
      fr: "snomiao. Tous droits réservés.",
      de: "snomiao. Alle Rechte vorbehalten.",
      ar: "snomiao. جميع الحقوق محفوظة.",
      pt: "snomiao. Todos os direitos reservados.",
      ru: "snomiao. Все права защищены.",
      hi: "snomiao। सर्वाधिकार सुरक्षित।",
      it: "snomiao. Tutti i diritti riservati.",
      nl: "snomiao. Alle rechten voorbehouden.",
      pl: "snomiao. Wszelkie prawa zastrzeżone.",
      tr: "snomiao. Tüm hakları saklıdır.",
      vi: "snomiao. Đã đăng ký bản quyền.",
      th: "snomiao สงวนลิขสิทธิ์",
      id: "snomiao. Hak cipta dilindungi.",
    }),
  },
} satisfies DeclarationContent;

export default footerContent;
