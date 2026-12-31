package fr.younivers.update;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Exposes only the verified update APK, with temporary read permission. */
public final class UpdateFileProvider extends ContentProvider {
    static final String APK = "native-update.apk";
    @Override public boolean onCreate() { return true; }
    private File file(Uri uri) {
        if (uri == null || !("/" + APK).equals(uri.getPath())
                || !((getContext().getPackageName()) + ".updatefiles").equals(uri.getAuthority()))
            throw new IllegalArgumentException("Invalid update URI");
        return new File(getContext().getCacheDir(), APK);
    }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException("Read only");
        return ParcelFileDescriptor.open(file(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public String getType(Uri uri) { file(uri); return "application/vnd.android.package-archive"; }
    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String order) {
        File f=file(uri);
        if (projection==null) projection=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(projection);
        Object[] values=new Object[projection.length];
        for(int i=0;i<projection.length;i++){
            if(OpenableColumns.DISPLAY_NAME.equals(projection[i])) values[i]=APK;
            else if(OpenableColumns.SIZE.equals(projection[i])) values[i]=f.length();
        }
        c.addRow(values); return c;
    }
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
}
