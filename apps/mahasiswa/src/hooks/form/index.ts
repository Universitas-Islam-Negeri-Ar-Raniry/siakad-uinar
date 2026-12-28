import { createFormHook } from "@tanstack/react-form";
import { fieldContext, formContext } from "./context";
import { Checkbox } from "./checkbox";
import { Combobox } from "./combobox";
import { DatePicker } from "./date-picker";
import { Input } from "./input";
import { Select } from "./select";
import { SubscribeButton } from "./subscribe-button";
import { TextArea } from "./textarea";
import { InputGroup } from "./input-group";
import { TinymceEditor } from "./tinymce-editor";

export const { useAppForm, withForm } = createFormHook({
   fieldComponents: {
      Input,
      Select,
      DatePicker,
      Combobox,
      Checkbox,
      TextArea,
      InputGroup,
      TinymceEditor,
   },
   formComponents: {
      SubscribeButton,
   },
   fieldContext,
   formContext,
});
