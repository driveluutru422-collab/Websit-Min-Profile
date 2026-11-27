import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "your-project-id";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

export default defineConfig({
  name: "default",
  title: "Portfolio — Quản trị nội dung",
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Nội dung")
          .items([
            // "Cài đặt chung" is a single document, not a list.
            S.listItem()
              .title("Cài đặt chung")
              .id("settings")
              .child(S.document().schemaType("settings").documentId("settings")),
            S.divider(),
            S.documentTypeListItem("project").title("Dự án"),
            S.documentTypeListItem("product").title("LUT & Khoá học"),
            S.divider(),
            S.documentTypeListItem("post").title("Bài viết (Blog)"),
            S.documentTypeListItem("postCategory").title("Chuyên mục blog"),
            S.divider(),
            S.documentTypeListItem("client").title("Khách hàng"),
            S.documentTypeListItem("award").title("Giải thưởng & báo chí"),
          ]),
    }),
    visionTool(),
  ],
  schema: { types: schemaTypes },
  document: {
    // Settings is a singleton: hide it from "Create new".
    newDocumentOptions: (prev) => prev.filter((item) => item.templateId !== "settings"),
    actions: (prev, { schemaType }) =>
      schemaType === "settings" ? prev.filter(({ action }) => action !== "duplicate" && action !== "delete") : prev,
  },
});
