import { defineComponentPage } from "../../registry/types.js";
import FormUploadOtpDocPage from "./FormUploadOtpDocPage.vue";

export default defineComponentPage({
  slug: "form-upload-otp",
  title: "OTP, rating, file input and dropzone",
  summary:
    "Multi-slot OtpInput, accessible radio-group Rating, clean-slate FileInput (.ae-file-input), and drag-and-drop Dropzone with inline validation.",
  tier: 1,
  category: "Forms",
  icon: "upload",
  order: 45,
  component: FormUploadOtpDocPage,
});
