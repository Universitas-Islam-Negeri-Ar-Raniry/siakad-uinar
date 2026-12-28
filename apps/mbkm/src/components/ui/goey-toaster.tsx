import { GooeyToaster as GooeyToasterPrimitive, gooeyToast } from "goey-toast"
import type { GooeyToasterProps } from "goey-toast"
import "goey-toast/styles.css"

export { gooeyToast }
export type { GooeyToasterProps }


function GooeyToaster(props: GooeyToasterProps) {
  return <GooeyToasterPrimitive position="bottom-right" {...props} />
}

export { GooeyToaster }
