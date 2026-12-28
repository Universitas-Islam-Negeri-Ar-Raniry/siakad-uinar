import { createFormHook } from "@tanstack/react-form";
import { fieldContext, formContext } from "./context";
import { Checkbox } from "./checkbox";
import { Combobox } from "./combobox";
import { DatePicker } from "./date-picker";
import { Input } from "./input";
import { Select } from "./select";
import { SubscribeButton } from "./subscribe-button";
import { TextArea } from "./textarea";
import { TinymceEditor } from "./tinymce-editor";
import { CustomTinymceEditor } from "./custom-tinymce-editor";
import { InputGroup } from "./input-group";
import ToggleGroup from "./toggle-group";

export const { useAppForm, withForm } = createFormHook({
   fieldComponents: {
      Input,
      Select,
      DatePicker,
      Combobox,
      Checkbox,
      TinymceEditor,
      TextArea,
      CustomTinymceEditor,
      InputGroup,
      ToggleGroup,
   },
   formComponents: {
      SubscribeButton,
   },
   fieldContext,
   formContext,
});
