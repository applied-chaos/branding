import { defineComponentPage } from "../../registry/types.js";
import FormUploadOtpDocPage from "./FormUploadOtpDocPage.vue";

export default defineComponentPage({
  slug: "form-upload-otp",
  title: "OTP, rating, file input and dropzone",
  summary:
    "Multi-slot OtpInput, accessible radio-group Rating, clean-slate FileInput (.ae-file-input), and drag-and-drop Dropzone with inline validation.",
  tier: 1,
  category: "Forms and inputs",
  icon: "upload",
  order: 45,
  components: [
    { name: "Verification code (OTP)", anchor: "verification-code-otp-and-star-rating" },
    { name: "Star rating", anchor: "verification-code-otp-and-star-rating" },
    { name: "File input", anchor: "file-input-and-dropzone" },
    { name: "Dropzone", anchor: "file-input-and-dropzone" },
  ],
  component: FormUploadOtpDocPage,
});
