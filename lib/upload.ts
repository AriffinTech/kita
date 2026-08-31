import { createClient } from "./supabase/client";

const supabase = createClient();

export async function uploadPhoto(file: File, spaceId: string, userId: string) {
  return new Promise<{ path: string } | { error: any }>((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        const max = 1600;

        if (width > height) {
          if (width > max) {
            height *= max / width;
            width = max;
          }
        } else {
          if (height > max) {
            width *= max / height;
            height = max;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          async (blob) => {
            if (!blob) return resolve({ error: "Canvas to Blob failed" });

            const ext = "webp";
            const fileName = `${spaceId}/${userId}/${crypto.randomUUID()}.${ext}`;

            const { data, error } = await supabase.storage
              .from("kita-media")
              .upload(fileName, blob, {
                contentType: "image/webp",
                cacheControl: "31536000",
              });

            if (error) {
              resolve({ error });
            } else {
              resolve({ path: data.path });
            }
          },
          "image/webp",
          0.85
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
