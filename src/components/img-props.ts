// A picture's props, one definition for the two components that take them: Img, and Caption,
// which passes them to the Img it holds.
import type { PropType } from 'vue'
import { isBlur, isOpacity } from '../core/image'

export const imgProps = {
  file: String, // path inside the images folder
  src: String, // any URL, instead of file
  alt: { type: String, default: '' },
  fit: { type: String as PropType<'cover' | 'contain'>, validator: (v: string) => ['cover', 'contain'].includes(v) },
  position: String,
  opacity: { type: [Number, String], validator: isOpacity },
  blur: { type: [Number, String], validator: isBlur },
  rounded: { type: [Boolean, String, Number], default: false },
}
