import { defineConfig } from "react-doctor/api";

export default defineConfig({
   ignore: {
      overrides: [
         {
            files: ["src/bones/index.ts", "src/lib/utils.ts"],
            rules: ["deslop/unused-export"],
         },
         {
            files: ["src/components/bundle-editor.tsx", "src/components/card-detail.tsx", "src/components/card-forms.tsx"],
            rules: ["deslop/unused-file"],
         },
      ],
   },
});
