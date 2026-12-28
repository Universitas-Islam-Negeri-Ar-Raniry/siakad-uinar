import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import BundledEditor from "@/components/bundle-editor";
import { useFieldContext } from "./context";
import type { Props } from "./types";

const escapeHtml = (value: string): string => {
   return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
};

export function TinymceEditor({ height = 500, col, error, label, required }: Props) {
   const field = useFieldContext();

   return (
      <Field className={cn("col-12", `col-md-${col}`)} data-invalid={!!error}>
         <FieldContent>
            {label && (
               <FieldLabel htmlFor={field.name}>
                  {label}
                  {required && ` *`}
               </FieldLabel>
            )}
            <BundledEditor
               id={field.name}
               value={field.state.value == null ? "" : String(field.state.value)}
               onEditorChange={field.handleChange}
               onBlur={field.handleBlur}
               init={{
                  height,
                  menubar: false,
                  plugins: [
                     "advlist",
                     "autolink",
                     "lists",
                     "link",
                     "image",
                     "charmap",
                     "anchor",
                     "searchreplace",
                     "visualblocks",
                     "code",
                     "fullscreen",
                     "insertdatetime",
                     "media",
                     "table",
                     "preview",
                     "help",
                     "wordcount",
                  ],
                  toolbar:
                     "undo redo | blocks | " +
                     "bold italic forecolor | alignleft aligncenter " +
                     "alignright alignjustify | bullist numlist outdent indent | " +
                     "removeformat | help | code",
                  content_style: "body { font-family:Helvetica,Arial,sans-serif; font-size:14px }",
                  setup: (editor) => {
                     editor.on("paste", (event) => {
                        event.preventDefault();

                        const text = event.clipboardData?.getData("text/plain") ?? "";

                        const html = escapeHtml(text).replace(/\r?\n/g, "");

                        editor.selection.setContent(html);
                     });
                  },
               }}
            />
            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
