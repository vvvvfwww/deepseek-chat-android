package com.dsh.deepseekchat;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.*;

final class ChatFiles {
    static String save(Context context, String name, byte[] bytes, String mime) throws IOException {
        name = new File(name).getName();
        if (Build.VERSION.SDK_INT >= 29) {
            ContentResolver resolver = context.getContentResolver();
            ContentValues data = new ContentValues();
            data.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            data.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            data.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/DSH-Go");
            data.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri item = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, data);
            if (item == null) throw new IOException("无法创建下载文件");
            boolean committed = false;
            try {
                try (OutputStream out = resolver.openOutputStream(item)) {
                    if (out == null) throw new IOException("无法写入下载文件");
                    out.write(bytes);
                }
                data.clear();
                data.put(MediaStore.MediaColumns.IS_PENDING, 0);
                if (resolver.update(item, data, null, null) != 1) throw new IOException("无法完成导出");
                committed = true;
                return "下载/DSH-Go/" + name;
            } finally {
                if (!committed) resolver.delete(item, null, null);
            }
        }
        File parent = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        if (parent == null) throw new IOException("存储不可用");
        File dir = new File(parent, "DSH-Go");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("无法创建下载目录");
        File target = new File(dir, name);
        try (OutputStream out = new FileOutputStream(target)) { out.write(bytes); }
        return target.getAbsolutePath();
    }

    static String image(ContentResolver resolver, Uri uri) {
        Bitmap bitmap = null;
        try {
            BitmapFactory.Options options = new BitmapFactory.Options();
            options.inJustDecodeBounds = true;
            try (InputStream input = resolver.openInputStream(uri)) {
                BitmapFactory.decodeStream(input, null, options);
            }
            int edge = Math.max(options.outWidth, options.outHeight);
            if (edge <= 0) return null;
            options.inJustDecodeBounds = false;
            options.inSampleSize = 1;
            while (edge / options.inSampleSize > 2200) options.inSampleSize *= 2;
            int orientation = 1;
            try (InputStream input = resolver.openInputStream(uri)) {
                orientation = new ExifInterface(input).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1);
            } catch (IOException ignored) { /* Optional EXIF metadata. */ }
            try (InputStream input = resolver.openInputStream(uri)) {
                bitmap = BitmapFactory.decodeStream(input, null, options);
            }
            if (bitmap == null) return null;
            Matrix transform = new Matrix();
            switch (orientation) {
                case 2: transform.setScale(-1, 1); break;
                case 3: transform.setRotate(180); break;
                case 4: transform.setScale(1, -1); break;
                case 5: transform.setRotate(90); transform.postScale(-1, 1); break;
                case 6: transform.setRotate(90); break;
                case 7: transform.setRotate(-90); transform.postScale(-1, 1); break;
                case 8: transform.setRotate(-90); break;
            }
            float scale = Math.min(1f, 1600f / Math.max(bitmap.getWidth(), bitmap.getHeight()));
            transform.postScale(scale, scale);
            Bitmap result = Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), transform, true);
            if (result != bitmap) bitmap.recycle();
            bitmap = result;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            if (!bitmap.compress(Bitmap.CompressFormat.JPEG, 85, out)) return null;
            return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception | OutOfMemoryError error) {
            return null;
        } finally {
            if (bitmap != null) bitmap.recycle();
        }
    }
}
