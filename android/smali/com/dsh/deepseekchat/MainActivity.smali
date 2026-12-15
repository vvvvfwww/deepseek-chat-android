.class public Lcom/dsh/deepseekchat/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/dsh/deepseekchat/MainActivity$DshBridge;
    }
.end annotation


# static fields
.field private static final FILE_CHOOSER_REQ:I = 0x3e9

.field private static final NATIVE_PICK_REQ:I = 0x3ea

.field private static final PICK_MAX_BYTES:I = 0x1200000

.field private static final VIRTUAL_HOST:Ljava/lang/String; = "appassets.local"


# instance fields
.field private final activeStreams:Ljava/util/concurrent/ConcurrentHashMap;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/concurrent/ConcurrentHashMap<",
            "Ljava/lang/Integer;",
            "Ljava/net/HttpURLConnection;",
            ">;"
        }
    .end annotation
.end field

.field private filePathCallback:Landroid/webkit/ValueCallback;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Landroid/webkit/ValueCallback<",
            "[",
            "Landroid/net/Uri;",
            ">;"
        }
    .end annotation
.end field

.field private volatile insetsDelivered:Z

.field private lastInsetIme:I

.field private lastInsetNav:I

.field private lastInsetTop:I

.field private volatile lastPageUrl:Ljava/lang/String;

.field private nativePickKind:Ljava/lang/String;

.field private webView:Landroid/webkit/WebView;


# direct methods
.method public constructor <init>()V
    .locals 1

    .line 58
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    .line 65
    const-string v0, "image"

    iput-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->nativePickKind:Ljava/lang/String;

    const/4 v0, 0x0

    .line 70
    iput-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastPageUrl:Ljava/lang/String;

    .line 72
    new-instance v0, Ljava/util/concurrent/ConcurrentHashMap;

    invoke-direct {v0}, Ljava/util/concurrent/ConcurrentHashMap;-><init>()V

    iput-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->activeStreams:Ljava/util/concurrent/ConcurrentHashMap;

    const/4 v0, -0x1

    .line 74
    iput v0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetTop:I

    iput v0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetIme:I

    iput v0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetNav:I

    const/4 v0, 0x0

    .line 322
    iput-boolean v0, p0, Lcom/dsh/deepseekchat/MainActivity;->insetsDelivered:Z

    return-void
.end method

.method static synthetic access$000(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;
    .locals 0

    .line 58
    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->serveAsset(Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    .locals 0

    .line 58
    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->toastShort(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z
    .locals 0

    .line 58
    invoke-direct {p0}, Lcom/dsh/deepseekchat/MainActivity;->trustedCaller()Z

    move-result p0

    return p0
.end method

.method static synthetic access$1100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    .line 58
    invoke-direct {p0, p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->saveDataUrl(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1200(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 58
    invoke-static {p0}, Lcom/dsh/deepseekchat/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    .locals 0

    .line 58
    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->evalJs(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic access$1400(Lcom/dsh/deepseekchat/MainActivity;)Ljava/util/concurrent/ConcurrentHashMap;
    .locals 0

    .line 58
    iget-object p0, p0, Lcom/dsh/deepseekchat/MainActivity;->activeStreams:Ljava/util/concurrent/ConcurrentHashMap;

    return-object p0
.end method

.method static synthetic access$1502(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 58
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->nativePickKind:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$1600(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/net/HttpURLConnection;
    .locals 0
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 58
    invoke-direct {p0, p1, p2, p3}, Lcom/dsh/deepseekchat/MainActivity;->openPost(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/net/HttpURLConnection;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$1700(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Z
    .locals 0

    .line 58
    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->looksLikeV1(Ljava/lang/String;)Z

    move-result p0

    return p0
.end method

.method static synthetic access$1800(Lcom/dsh/deepseekchat/MainActivity;Ljava/io/InputStream;)Ljava/lang/String;
    .locals 0
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 58
    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->readAll(Ljava/io/InputStream;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$1900(ILjava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 58
    invoke-static {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->httpErrorMessage(ILjava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2000(Lcom/dsh/deepseekchat/MainActivity;)Landroid/webkit/WebView;
    .locals 0

    .line 58
    iget-object p0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    return-object p0
.end method

.method static synthetic access$202(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 58
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->lastPageUrl:Ljava/lang/String;

    return-object p1
.end method

.method static synthetic access$2100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;[BLjava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 58
    invoke-direct {p0, p1, p2, p3}, Lcom/dsh/deepseekchat/MainActivity;->saveToDownloads(Ljava/lang/String;[BLjava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static synthetic access$2201(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 0

    .line 58
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    return-void
.end method

.method static synthetic access$2301(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 0

    .line 58
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    return-void
.end method

.method static synthetic access$2401(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 0

    .line 58
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    return-void
.end method

.method static synthetic access$2501(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 0

    .line 58
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    return-void
.end method

.method static synthetic access$300(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 0

    .line 58
    invoke-direct {p0}, Lcom/dsh/deepseekchat/MainActivity;->scheduleInsetsRetry()V

    return-void
.end method

.method static synthetic access$400(Lcom/dsh/deepseekchat/MainActivity;)Landroid/webkit/ValueCallback;
    .locals 0

    .line 58
    iget-object p0, p0, Lcom/dsh/deepseekchat/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    return-object p0
.end method

.method static synthetic access$402(Lcom/dsh/deepseekchat/MainActivity;Landroid/webkit/ValueCallback;)Landroid/webkit/ValueCallback;
    .locals 0

    .line 58
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    return-object p1
.end method

.method static synthetic access$600(Lcom/dsh/deepseekchat/MainActivity;)I
    .locals 0

    .line 58
    iget p0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetIme:I

    return p0
.end method

.method static synthetic access$602(Lcom/dsh/deepseekchat/MainActivity;I)I
    .locals 0

    .line 58
    iput p1, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetIme:I

    return p1
.end method

.method static synthetic access$700(Lcom/dsh/deepseekchat/MainActivity;)I
    .locals 0

    .line 58
    iget p0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetTop:I

    return p0
.end method

.method static synthetic access$800(Lcom/dsh/deepseekchat/MainActivity;)I
    .locals 0

    .line 58
    iget p0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetNav:I

    return p0
.end method

.method static synthetic access$900(Lcom/dsh/deepseekchat/MainActivity;III)V
    .locals 0

    .line 58
    invoke-direct {p0, p1, p2, p3}, Lcom/dsh/deepseekchat/MainActivity;->pushInsetsJs(III)V

    return-void
.end method

.method private currentTextZoom()I
    .locals 3

    const/16 v0, 0x64

    .line 398
    :try_start_0
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getResources()Landroid/content/res/Resources;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v1

    iget v1, v1, Landroid/content/res/Configuration;->fontScale:F

    const/high16 v2, 0x42c80000    # 100.0f

    mul-float/2addr v1, v2

    .line 399
    invoke-static {v1}, Ljava/lang/Math;->round(F)I

    move-result v1

    const/16 v2, 0xc8

    .line 400
    invoke-static {v2, v1}, Ljava/lang/Math;->min(II)I

    move-result v1

    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :catchall_0
    return v0
.end method

.method private evalJs(Ljava/lang/String;)V
    .locals 1

    .line 356
    new-instance v0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda11;

    invoke-direct {v0, p0, p1}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda11;-><init>(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method private static guessMime(Ljava/lang/String;)Ljava/lang/String;
    .locals 1

    .line 985
    const-string v0, ".html"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_0

    const-string p0, "text/html"

    return-object p0

    .line 986
    :cond_0
    const-string v0, ".js"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_10

    const-string v0, ".mjs"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1

    goto/16 :goto_1

    .line 987
    :cond_1
    const-string v0, ".css"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_2

    const-string p0, "text/css"

    return-object p0

    .line 988
    :cond_2
    const-string v0, ".json"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_3

    const-string p0, "application/json"

    return-object p0

    .line 989
    :cond_3
    const-string v0, ".svg"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_4

    const-string p0, "image/svg+xml"

    return-object p0

    .line 990
    :cond_4
    const-string v0, ".png"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_5

    const-string p0, "image/png"

    return-object p0

    .line 991
    :cond_5
    const-string v0, ".jpg"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_f

    const-string v0, ".jpeg"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_6

    goto :goto_0

    .line 992
    :cond_6
    const-string v0, ".webp"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_7

    const-string p0, "image/webp"

    return-object p0

    .line 993
    :cond_7
    const-string v0, ".gif"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_8

    const-string p0, "image/gif"

    return-object p0

    .line 994
    :cond_8
    const-string v0, ".ico"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_9

    const-string p0, "image/x-icon"

    return-object p0

    .line 995
    :cond_9
    const-string v0, ".wasm"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_a

    const-string p0, "application/wasm"

    return-object p0

    .line 996
    :cond_a
    const-string v0, ".woff"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_b

    const-string p0, "font/woff"

    return-object p0

    .line 997
    :cond_b
    const-string v0, ".woff2"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_c

    const-string p0, "font/woff2"

    return-object p0

    .line 998
    :cond_c
    const-string v0, ".ttf"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_d

    const-string p0, "font/ttf"

    return-object p0

    .line 999
    :cond_d
    const-string v0, ".otf"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_e

    const-string p0, "font/otf"

    return-object p0

    .line 1000
    :cond_e
    const-string p0, "application/octet-stream"

    return-object p0

    .line 991
    :cond_f
    :goto_0
    const-string p0, "image/jpeg"

    return-object p0

    .line 986
    :cond_10
    :goto_1
    const-string p0, "text/javascript"

    return-object p0
.end method

.method private static httpErrorMessage(ILjava/lang/String;)Ljava/lang/String;
    .locals 5

    .line 379
    const-string v0, ""

    if-nez p1, :cond_0

    move-object p1, v0

    goto :goto_0

    :cond_0
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    .line 380
    :goto_0
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v2, 0x12c

    if-le v1, v2, :cond_1

    const/4 v1, 0x0

    invoke-virtual {p1, v1, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p1

    :cond_1
    const/16 v1, 0x191

    .line 381
    const-string v2, "\uff1a"

    const-string v3, "\uff09"

    if-eq p0, v1, :cond_6

    const/16 v1, 0x193

    if-ne p0, v1, :cond_2

    goto :goto_2

    :cond_2
    const/16 v1, 0x194

    if-ne p0, v1, :cond_3

    .line 385
    const-string p0, "\u63a5\u53e3\u4e0d\u5b58\u5728\uff08HTTP 404\uff09\uff1aBase URL \u8def\u5f84\u4e0d\u5bf9\uff0c\u901a\u5e38\u9700\u8981\u5e26 /v1"

    return-object p0

    :cond_3
    const/16 v1, 0x1ad

    if-ne p0, v1, :cond_4

    .line 387
    const-string p0, "\u8bf7\u6c42\u592a\u9891\u7e41\u6216\u989d\u5ea6\u4e0d\u8db3\uff08HTTP 429\uff09"

    return-object p0

    .line 388
    :cond_4
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v4, "\u8bf7\u6c42\u5931\u8d25\uff08HTTP "

    invoke-direct {v1, v4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-eqz p0, :cond_5

    goto :goto_1

    :cond_5
    new-instance p0, Ljava/lang/StringBuilder;

    invoke-direct {p0, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    :goto_1
    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 382
    :cond_6
    :goto_2
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "\u8ba4\u8bc1\u5931\u8d25\uff08HTTP "

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-eqz p0, :cond_7

    const-string p0, "\uff1aAPI Key \u4e0d\u6b63\u786e\u6216\u6ca1\u6709\u6743\u9650"

    goto :goto_3

    :cond_7
    new-instance p0, Ljava/lang/StringBuilder;

    invoke-direct {p0, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    :goto_3
    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static jsStr(Ljava/lang/String;)Ljava/lang/String;
    .locals 5

    if-nez p0, :cond_0

    .line 335
    const-string p0, "null"

    return-object p0

    .line 336
    :cond_0
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    add-int/lit8 v1, v1, 0x10

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(I)V

    const/16 v1, 0x22

    .line 337
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    const/4 v2, 0x0

    .line 338
    :goto_0
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v3

    if-ge v2, v3, :cond_7

    .line 339
    invoke-virtual {p0, v2}, Ljava/lang/String;->charAt(I)C

    move-result v3

    const/16 v4, 0x9

    if-eq v3, v4, :cond_6

    const/16 v4, 0xa

    if-eq v3, v4, :cond_5

    const/16 v4, 0xd

    if-eq v3, v4, :cond_4

    if-eq v3, v1, :cond_3

    const/16 v4, 0x5c

    if-eq v3, v4, :cond_2

    const/16 v4, 0x20

    if-ge v3, v4, :cond_1

    .line 347
    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    filled-new-array {v3}, [Ljava/lang/Object;

    move-result-object v3

    const-string v4, "\\u%04x"

    invoke-static {v4, v3}, Ljava/lang/String;->format(Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_1

    .line 348
    :cond_1
    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    goto :goto_1

    .line 342
    :cond_2
    const-string v3, "\\\\"

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_1

    .line 341
    :cond_3
    const-string v3, "\\\""

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_1

    .line 344
    :cond_4
    const-string v3, "\\r"

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_1

    .line 343
    :cond_5
    const-string v3, "\\n"

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_1

    .line 345
    :cond_6
    const-string v3, "\\t"

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :goto_1
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    .line 351
    :cond_7
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 352
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private looksLikeV1(Ljava/lang/String;)Z
    .locals 1

    .line 392
    const-string v0, ".*/v\\d+([a-z0-9]*)?($|/.*)"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result p1

    return p1
.end method

.method private static mimeExt(Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    .line 937
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    move-result v0

    const/4 v1, -0x1

    sparse-switch v0, :sswitch_data_0

    goto :goto_0

    :sswitch_0
    const-string v0, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_0

    goto :goto_0

    :cond_0
    const/4 v1, 0x5

    goto :goto_0

    :sswitch_1
    const-string v0, "text/plain"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_1

    goto :goto_0

    :cond_1
    const/4 v1, 0x4

    goto :goto_0

    :sswitch_2
    const-string v0, "text/x-markdown"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_2

    goto :goto_0

    :cond_2
    const/4 v1, 0x3

    goto :goto_0

    :sswitch_3
    const-string v0, "application/json"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_3

    goto :goto_0

    :cond_3
    const/4 v1, 0x2

    goto :goto_0

    :sswitch_4
    const-string v0, "text/markdown"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_4

    goto :goto_0

    :cond_4
    const/4 v1, 0x1

    goto :goto_0

    :sswitch_5
    const-string v0, "application/pdf"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_5

    goto :goto_0

    :cond_5
    const/4 v1, 0x0

    :goto_0
    packed-switch v1, :pswitch_data_0

    .line 943
    const-string p0, ".bin"

    return-object p0

    .line 942
    :pswitch_0
    const-string p0, ".xlsx"

    return-object p0

    .line 939
    :pswitch_1
    const-string p0, ".txt"

    return-object p0

    .line 940
    :pswitch_2
    const-string p0, ".json"

    return-object p0

    .line 938
    :pswitch_3
    const-string p0, ".md"

    return-object p0

    .line 941
    :pswitch_4
    const-string p0, ".pdf"

    return-object p0

    :sswitch_data_0
    .sparse-switch
        -0x4a68144d -> :sswitch_5
        -0x1fc7646f -> :sswitch_4
        -0x29cf5b9 -> :sswitch_3
        0x150004c6 -> :sswitch_2
        0x30b78e68 -> :sswitch_1
        0x76d7a0a2 -> :sswitch_0
    .end sparse-switch

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_3
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method private openPost(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/net/HttpURLConnection;
    .locals 2
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 860
    new-instance v0, Ljava/net/URL;

    invoke-direct {v0, p1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object p1

    check-cast p1, Ljava/net/HttpURLConnection;

    const/16 v0, 0x3a98

    .line 861
    invoke-virtual {p1, v0}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    const v0, 0x0

    .line 862
    invoke-virtual {p1, v0}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 863
    const-string v0, "POST"

    invoke-virtual {p1, v0}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    const/4 v0, 0x1

    .line 864
    invoke-virtual {p1, v0}, Ljava/net/HttpURLConnection;->setDoOutput(Z)V

    .line 865
    const-string v0, "Content-Type"

    const-string v1, "application/json"

    invoke-virtual {p1, v0, v1}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 866
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "Bearer "

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    const-string v0, "Authorization"

    invoke-virtual {p1, v0, p2}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 867
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getOutputStream()Ljava/io/OutputStream;

    move-result-object p2

    .line 868
    const-string v0, "UTF-8"

    invoke-virtual {p3, v0}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object p3

    invoke-virtual {p2, p3}, Ljava/io/OutputStream;->write([B)V

    .line 869
    invoke-virtual {p2}, Ljava/io/OutputStream;->close()V

    return-object p1
.end method

.method private pickDisplayName(Landroid/net/Uri;)Ljava/lang/String;
    .locals 8

    .line 779
    const-string v0, "_display_name"

    const/4 v1, 0x0

    .line 782
    :try_start_0
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v4
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    const/4 v6, 0x0

    const/4 v7, 0x0

    const/4 v5, 0x0

    move-object v3, p1

    :try_start_1
    invoke-virtual/range {v2 .. v7}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;

    move-result-object p1
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    if-eqz p1, :cond_0

    .line 783
    :try_start_2
    invoke-interface {p1}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v2

    if-eqz v2, :cond_0

    .line 784
    invoke-interface {p1, v0}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v0

    if-ltz v0, :cond_0

    .line 785
    invoke-interface {p1, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v0
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_2

    move-object v1, v0

    :cond_0
    if-eqz p1, :cond_1

    .line 789
    :goto_0
    invoke-interface {p1}, Landroid/database/Cursor;->close()V

    goto :goto_1

    :catchall_0
    move-object v3, p1

    :catchall_1
    move-object p1, v1

    :catchall_2
    if-eqz p1, :cond_1

    goto :goto_0

    :cond_1
    :goto_1
    if-eqz v1, :cond_2

    .line 791
    invoke-virtual {v1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_4

    .line 792
    :cond_2
    invoke-virtual {v3}, Landroid/net/Uri;->getLastPathSegment()Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_3

    .line 793
    const-string p1, "\u9644\u4ef6"

    goto :goto_2

    :cond_3
    const-string v0, ".*/"

    const-string v1, ""

    invoke-virtual {p1, v0, v1}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    :goto_2
    move-object v1, p1

    :cond_4
    return-object v1
.end method

.method private pushInsetsJs(III)V
    .locals 2

    .line 325
    iget v0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetTop:I

    if-ne p1, v0, :cond_0

    iget v0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetIme:I

    if-ne p2, v0, :cond_0

    iget v0, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetNav:I

    if-ne p3, v0, :cond_0

    return-void

    .line 326
    :cond_0
    iput p1, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetTop:I

    .line 327
    iput p2, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetIme:I

    .line 328
    iput p3, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetNav:I

    .line 329
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "window.__insets&&window.__insets("

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, ","

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, ")"

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->evalJs(Ljava/lang/String;)V

    return-void
.end method

.method private pushInsetsNow()V
    .locals 4

    .line 287
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    if-lt v0, v1, :cond_2

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    goto :goto_0

    .line 289
    :cond_0
    :try_start_0
    invoke-virtual {v0}, Landroid/webkit/WebView;->getRootWindowInsets()Landroid/view/WindowInsets;

    move-result-object v0

    if-nez v0, :cond_1

    goto :goto_0

    .line 291
    :cond_1
    invoke-static {}, Landroid/view/WindowInsets$Type;->statusBars()I

    move-result v1

    .line 292
    invoke-static {}, Landroid/view/WindowInsets$Type;->displayCutout()I

    move-result v2

    or-int/2addr v1, v2

    .line 291
    invoke-virtual {v0, v1}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object v1

    iget v1, v1, Landroid/graphics/Insets;->top:I

    .line 293
    invoke-static {}, Landroid/view/WindowInsets$Type;->ime()I

    move-result v2

    invoke-virtual {v0, v2}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object v2

    iget v2, v2, Landroid/graphics/Insets;->bottom:I

    .line 294
    invoke-static {}, Landroid/view/WindowInsets$Type;->navigationBars()I

    move-result v3

    invoke-virtual {v0, v3}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object v0

    iget v0, v0, Landroid/graphics/Insets;->bottom:I

    const/4 v3, -0x1

    .line 295
    iput v3, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetTop:I

    .line 296
    iput v3, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetIme:I

    .line 297
    iput v3, p0, Lcom/dsh/deepseekchat/MainActivity;->lastInsetNav:I

    .line 298
    invoke-direct {p0, v1, v2, v0}, Lcom/dsh/deepseekchat/MainActivity;->pushInsetsJs(III)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :catchall_0
    :cond_2
    :goto_0
    return-void
.end method

.method private readAll(Ljava/io/InputStream;)Ljava/lang/String;
    .locals 4
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 371
    new-instance v0, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v0}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v1, 0x2000

    .line 372
    new-array v1, v1, [B

    .line 374
    :goto_0
    invoke-virtual {p1, v1}, Ljava/io/InputStream;->read([B)I

    move-result v2

    const/4 v3, -0x1

    if-eq v2, v3, :cond_0

    const/4 v3, 0x0

    invoke-virtual {v0, v1, v3, v2}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_0

    .line 375
    :cond_0
    const-string p1, "UTF-8"

    invoke-virtual {v0, p1}, Ljava/io/ByteArrayOutputStream;->toString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method

.method private readImageBase64(Landroid/net/Uri;)Ljava/lang/String;
    .locals 10

    const/4 v0, 0x0

    .line 800
    :try_start_0
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    invoke-virtual {v1, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object p1

    if-nez p1, :cond_1

    if-eqz p1, :cond_0

    .line 835
    :goto_0
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_2

    :cond_0
    return-object v0

    .line 802
    :cond_1
    :try_start_1
    new-instance v1, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v1}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v2, 0x2000

    .line 803
    new-array v2, v2, [B

    const-wide/16 v3, 0x0

    .line 806
    :goto_1
    invoke-virtual {p1, v2}, Ljava/io/InputStream;->read([B)I

    move-result v5

    const/4 v6, -0x1

    const/4 v7, 0x0

    if-eq v5, v6, :cond_4

    int-to-long v8, v5

    add-long/2addr v3, v8

    const-wide/32 v8, 0x2800000

    cmp-long v6, v3, v8

    if-lez v6, :cond_3

    if-eqz p1, :cond_2

    goto :goto_0

    :cond_2
    return-object v0

    .line 809
    :cond_3
    invoke-virtual {v1, v2, v7, v5}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_1

    .line 811
    :cond_4
    invoke-virtual {v1}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object v1

    .line 812
    new-instance v2, Landroid/graphics/BitmapFactory$Options;

    invoke-direct {v2}, Landroid/graphics/BitmapFactory$Options;-><init>()V

    const/4 v3, 0x1

    .line 813
    iput-boolean v3, v2, Landroid/graphics/BitmapFactory$Options;->inJustDecodeBounds:Z

    .line 814
    array-length v4, v1

    invoke-static {v1, v7, v4, v2}, Landroid/graphics/BitmapFactory;->decodeByteArray([BIILandroid/graphics/BitmapFactory$Options;)Landroid/graphics/Bitmap;

    .line 815
    iget v4, v2, Landroid/graphics/BitmapFactory$Options;->outWidth:I

    if-lez v4, :cond_c

    iget v4, v2, Landroid/graphics/BitmapFactory$Options;->outHeight:I

    if-gtz v4, :cond_5

    goto/16 :goto_3

    :cond_5
    move v4, v3

    .line 818
    :goto_2
    iget v5, v2, Landroid/graphics/BitmapFactory$Options;->outWidth:I

    iget v6, v2, Landroid/graphics/BitmapFactory$Options;->outHeight:I

    invoke-static {v5, v6}, Ljava/lang/Math;->max(II)I

    move-result v5

    mul-int/lit8 v6, v4, 0x2

    div-int/2addr v5, v6

    const/16 v8, 0x640

    if-lt v5, v8, :cond_6

    move v4, v6

    goto :goto_2

    .line 819
    :cond_6
    new-instance v2, Landroid/graphics/BitmapFactory$Options;

    invoke-direct {v2}, Landroid/graphics/BitmapFactory$Options;-><init>()V

    .line 820
    iput v4, v2, Landroid/graphics/BitmapFactory$Options;->inSampleSize:I

    .line 821
    array-length v4, v1

    invoke-static {v1, v7, v4, v2}, Landroid/graphics/BitmapFactory;->decodeByteArray([BIILandroid/graphics/BitmapFactory$Options;)Landroid/graphics/Bitmap;

    move-result-object v1

    if-nez v1, :cond_8

    if-eqz p1, :cond_7

    goto :goto_0

    :cond_7
    return-object v0

    .line 823
    :cond_8
    invoke-virtual {v1}, Landroid/graphics/Bitmap;->getWidth()I

    move-result v2

    invoke-virtual {v1}, Landroid/graphics/Bitmap;->getHeight()I

    move-result v4

    int-to-float v5, v8

    .line 824
    invoke-static {v2, v4}, Ljava/lang/Math;->max(II)I

    move-result v6

    int-to-float v6, v6

    div-float/2addr v5, v6

    const/high16 v6, 0x3f800000    # 1.0f

    invoke-static {v6, v5}, Ljava/lang/Math;->min(FF)F

    move-result v5

    cmpg-float v6, v5, v6

    if-gez v6, :cond_a

    int-to-float v2, v2

    mul-float/2addr v2, v5

    .line 827
    invoke-static {v2}, Ljava/lang/Math;->round(F)I

    move-result v2

    invoke-static {v3, v2}, Ljava/lang/Math;->max(II)I

    move-result v2

    int-to-float v4, v4

    mul-float/2addr v4, v5

    invoke-static {v4}, Ljava/lang/Math;->round(F)I

    move-result v4

    invoke-static {v3, v4}, Ljava/lang/Math;->max(II)I

    move-result v4

    .line 826
    invoke-static {v1, v2, v4, v3}, Landroid/graphics/Bitmap;->createScaledBitmap(Landroid/graphics/Bitmap;IIZ)Landroid/graphics/Bitmap;

    move-result-object v2

    if-eq v2, v1, :cond_9

    .line 828
    invoke-virtual {v1}, Landroid/graphics/Bitmap;->recycle()V

    :cond_9
    move-object v1, v2

    .line 831
    :cond_a
    new-instance v2, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v2}, Ljava/io/ByteArrayOutputStream;-><init>()V

    .line 832
    sget-object v3, Landroid/graphics/Bitmap$CompressFormat;->JPEG:Landroid/graphics/Bitmap$CompressFormat;

    const/16 v4, 0x55

    invoke-virtual {v1, v3, v4, v2}, Landroid/graphics/Bitmap;->compress(Landroid/graphics/Bitmap$CompressFormat;ILjava/io/OutputStream;)Z

    .line 833
    invoke-virtual {v1}, Landroid/graphics/Bitmap;->recycle()V

    .line 834
    invoke-virtual {v2}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object v1

    const/4 v2, 0x2

    invoke-static {v1, v2}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v1
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-eqz p1, :cond_b

    .line 835
    :try_start_2
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_2

    :cond_b
    return-object v1

    :cond_c
    :goto_3
    if-eqz p1, :cond_d

    goto/16 :goto_0

    :cond_d
    return-object v0

    :catchall_0
    move-exception v1

    if-eqz p1, :cond_e

    .line 800
    :try_start_3
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    goto :goto_4

    :catchall_1
    move-exception p1

    :try_start_4
    invoke-virtual {v1, p1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_e
    :goto_4
    throw v1
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_2

    :catchall_2
    return-object v0
.end method

.method private readRawBase64(Landroid/net/Uri;)Ljava/lang/String;
    .locals 8

    const/4 v0, 0x0

    .line 842
    :try_start_0
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    invoke-virtual {v1, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object p1

    if-nez p1, :cond_1

    if-eqz p1, :cond_0

    .line 854
    :goto_0
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_2

    :cond_0
    return-object v0

    .line 844
    :cond_1
    :try_start_1
    new-instance v1, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v1}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v2, 0x2000

    .line 845
    new-array v2, v2, [B

    const-wide/16 v3, 0x0

    .line 848
    :goto_1
    invoke-virtual {p1, v2}, Ljava/io/InputStream;->read([B)I

    move-result v5

    const/4 v6, -0x1

    if-eq v5, v6, :cond_4

    int-to-long v6, v5

    add-long/2addr v3, v6

    const-wide/32 v6, 0x1200000

    cmp-long v6, v3, v6

    if-lez v6, :cond_3

    if-eqz p1, :cond_2

    goto :goto_0

    :cond_2
    return-object v0

    :cond_3
    const/4 v6, 0x0

    .line 851
    invoke-virtual {v1, v2, v6, v5}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_1

    .line 853
    :cond_4
    invoke-virtual {v1}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object v1

    const/4 v2, 0x2

    invoke-static {v1, v2}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v1
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-eqz p1, :cond_5

    .line 854
    :try_start_2
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_2

    :cond_5
    return-object v1

    :catchall_0
    move-exception v1

    if-eqz p1, :cond_6

    .line 842
    :try_start_3
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    goto :goto_2

    :catchall_1
    move-exception p1

    :try_start_4
    invoke-virtual {v1, p1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_6
    :goto_2
    throw v1
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_2

    :catchall_2
    return-object v0
.end method

.method private saveDataUrl(Ljava/lang/String;)V
    .locals 1

    const/4 v0, 0x0

    .line 895
    invoke-direct {p0, p1, v0}, Lcom/dsh/deepseekchat/MainActivity;->saveDataUrl(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method private saveDataUrl(Ljava/lang/String;Ljava/lang/String;)V
    .locals 2

    .line 900
    new-instance v0, Ljava/lang/Thread;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda14;

    invoke-direct {v1, p0, p1, p2}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda14;-><init>(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    invoke-direct {v0, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    .line 932
    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method private saveToDownloads(Ljava/lang/String;[BLjava/lang/String;)Ljava/lang/String;
    .locals 8

    const-string v0, "\u4e0b\u8f7d/"

    const-string v1, "Android/data/com.dsh.deepseekchat/files/Download/DSH-Go/"

    .line 950
    sget v2, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v3, 0x1d

    const/4 v4, 0x0

    if-lt v2, v3, :cond_0

    .line 952
    :try_start_0
    const-string v2, "android.provider.MediaStore$Downloads"

    invoke-static {v2}, Ljava/lang/Class;->forName(Ljava/lang/String;)Ljava/lang/Class;

    move-result-object v2

    .line 953
    const-string v3, "getContentUri"

    const/4 v5, 0x1

    new-array v5, v5, [Ljava/lang/Class;

    const-class v6, Ljava/lang/String;

    const/4 v7, 0x0

    aput-object v6, v5, v7

    invoke-virtual {v2, v3, v5}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v2

    const-string v3, "external_primary"

    filled-new-array {v3}, [Ljava/lang/Object;

    move-result-object v3

    .line 954
    invoke-virtual {v2, v4, v3}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/net/Uri;

    .line 955
    new-instance v3, Landroid/content/ContentValues;

    invoke-direct {v3}, Landroid/content/ContentValues;-><init>()V

    .line 956
    const-string v5, "_display_name"

    invoke-virtual {v3, v5, p1}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 957
    const-string v5, "mime_type"

    invoke-virtual {v3, v5, p3}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 958
    const-string p3, "relative_path"

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    sget-object v6, Landroid/os/Environment;->DIRECTORY_DOWNLOADS:Ljava/lang/String;

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v6, ""

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v3, p3, v5}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 959
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p3

    invoke-virtual {p3, v2, v3}, Landroid/content/ContentResolver;->insert(Landroid/net/Uri;Landroid/content/ContentValues;)Landroid/net/Uri;

    move-result-object p3

    if-eqz p3, :cond_0

    .line 961
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    invoke-virtual {v2, p3}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;)Ljava/io/OutputStream;

    move-result-object p3

    .line 962
    invoke-virtual {p3, p2}, Ljava/io/OutputStream;->write([B)V

    .line 963
    invoke-virtual {p3}, Ljava/io/OutputStream;->close()V

    .line 964
    new-instance p3, Ljava/lang/StringBuilder;

    invoke-direct {p3, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object p1

    .line 972
    :catch_0
    :cond_0
    :try_start_1
    new-instance p3, Ljava/io/File;

    sget-object v0, Landroid/os/Environment;->DIRECTORY_DOWNLOADS:Ljava/lang/String;

    invoke-virtual {p0, v0}, Lcom/dsh/deepseekchat/MainActivity;->getExternalFilesDir(Ljava/lang/String;)Ljava/io/File;

    move-result-object v0

    const-string v2, "DSH-Go"

    invoke-direct {p3, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 973
    invoke-virtual {p3}, Ljava/io/File;->exists()Z

    move-result v0

    if-nez v0, :cond_1

    invoke-virtual {p3}, Ljava/io/File;->mkdirs()Z

    .line 974
    :cond_1
    new-instance v0, Ljava/io/File;

    invoke-direct {v0, p3, p1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 975
    new-instance p3, Ljava/io/FileOutputStream;

    invoke-direct {p3, v0}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V

    .line 976
    invoke-virtual {p3, p2}, Ljava/io/FileOutputStream;->write([B)V

    .line 977
    invoke-virtual {p3}, Ljava/io/FileOutputStream;->close()V

    .line 978
    new-instance p2, Ljava/lang/StringBuilder;

    invoke-direct {p2, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1
    :try_end_1
    .catch Ljava/io/IOException; {:try_start_1 .. :try_end_1} :catch_1

    return-object p1

    :catch_1
    return-object v4
.end method

.method private scheduleInsetsRetry()V
    .locals 5

    .line 308
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    if-ge v0, v1, :cond_0

    return-void

    .line 309
    :cond_0
    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    const/4 v1, 0x0

    .line 310
    filled-new-array {v1}, [I

    move-result-object v2

    const/4 v3, 0x1

    .line 311
    new-array v3, v3, [Ljava/lang/Runnable;

    .line 312
    new-instance v4, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;

    invoke-direct {v4, p0, v2, v0, v3}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;-><init>(Lcom/dsh/deepseekchat/MainActivity;[ILandroid/os/Handler;[Ljava/lang/Runnable;)V

    aput-object v4, v3, v1

    .line 318
    aget-object v1, v3, v1

    const-wide/16 v2, 0x64

    invoke-virtual {v0, v1, v2, v3}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return-void
.end method

.method private serveAsset(Ljava/lang/String;)Landroid/webkit/WebResourceResponse;
    .locals 4

    const-string v0, "public"

    .line 875
    const-string v1, "/"

    if-nez p1, :cond_0

    move-object p1, v1

    .line 876
    :cond_0
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_1

    invoke-virtual {v1, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_2

    :cond_1
    const-string p1, "/index.html"

    .line 877
    :cond_2
    invoke-virtual {p1, v1}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_3

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, "index.html"

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    :cond_3
    const/4 v1, 0x0

    .line 879
    :try_start_0
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getAssets()Landroid/content/res/AssetManager;

    move-result-object v2

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;

    move-result-object v0

    .line 880
    const-string v2, ".html"

    invoke-virtual {p1, v2}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_5

    const-string v2, ".js"

    invoke-virtual {p1, v2}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_5

    const-string v2, ".css"

    .line 881
    invoke-virtual {p1, v2}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_5

    const-string v2, ".svg"

    invoke-virtual {p1, v2}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_5

    const-string v2, ".json"

    invoke-virtual {p1, v2}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_4

    goto :goto_0

    :cond_4
    const/4 v2, 0x0

    goto :goto_1

    :cond_5
    :goto_0
    const/4 v2, 0x1

    .line 882
    :goto_1
    new-instance v3, Landroid/webkit/WebResourceResponse;

    .line 883
    invoke-static {p1}, Lcom/dsh/deepseekchat/MainActivity;->guessMime(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-eqz v2, :cond_6

    const-string v2, "utf-8"

    goto :goto_2

    :cond_6
    move-object v2, v1

    :goto_2
    invoke-direct {v3, p1, v2, v0}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V

    .line 884
    new-instance p1, Ljava/util/HashMap;

    invoke-direct {p1}, Ljava/util/HashMap;-><init>()V

    .line 885
    const-string v0, "Access-Control-Allow-Origin"

    const-string v2, "*"

    invoke-interface {p1, v0, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    const-string v0, "Cache-Control"

    const-string v2, "no-store"

    invoke-interface {p1, v0, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 886
    invoke-virtual {v3, p1}, Landroid/webkit/WebResourceResponse;->setResponseHeaders(Ljava/util/Map;)V

    .line 887
    const-string p1, "OK"

    const/16 v0, 0xc8

    invoke-virtual {v3, v0, p1}, Landroid/webkit/WebResourceResponse;->setStatusCodeAndReasonPhrase(ILjava/lang/String;)V
    :try_end_0
    .catch Ljava/io/IOException; {:try_start_0 .. :try_end_0} :catch_0

    return-object v3

    :catch_0
    return-object v1
.end method

.method private setupImeAnimation()V
    .locals 3

    .line 253
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    if-ge v0, v1, :cond_0

    goto :goto_0

    .line 255
    :cond_0
    :try_start_0
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/view/Window;->setDecorFitsSystemWindows(Z)V

    .line 256
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/16 v1, 0x30

    invoke-virtual {v0, v1}, Landroid/view/Window;->setSoftInputMode(I)V

    .line 258
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda9;

    invoke-direct {v1, p0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda9;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setOnApplyWindowInsetsListener(Landroid/view/View$OnApplyWindowInsetsListener;)V

    .line 266
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$3;

    const/4 v2, 0x1

    invoke-direct {v1, p0, v2}, Lcom/dsh/deepseekchat/MainActivity$3;-><init>(Lcom/dsh/deepseekchat/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWindowInsetsAnimationCallback(Landroid/view/WindowInsetsAnimation$Callback;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :catchall_0
    :goto_0
    return-void
.end method

.method private toastShort(Ljava/lang/String;)V
    .locals 1

    .line 407
    new-instance v0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda3;

    invoke-direct {v0, p0, p1}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda3;-><init>(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method private trustedCaller()Z
    .locals 5

    const/4 v0, 0x0

    .line 421
    :try_start_0
    invoke-static {}, Landroid/os/Looper;->myLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v2

    if-ne v1, v2, :cond_0

    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v1, :cond_0

    .line 422
    invoke-virtual {v1}, Landroid/webkit/WebView;->getUrl()Ljava/lang/String;

    move-result-object v1

    goto :goto_0

    .line 423
    :cond_0
    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity;->lastPageUrl:Ljava/lang/String;

    :goto_0
    const/4 v2, 0x1

    if-nez v1, :cond_1

    return v2

    .line 425
    :cond_1
    invoke-static {v1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    .line 426
    const-string v3, "https"

    invoke-virtual {v1}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_2

    const-string v3, "appassets.local"

    invoke-virtual {v1}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-eqz v1, :cond_2

    return v2

    :catchall_0
    :cond_2
    return v0
.end method


# virtual methods
.method synthetic lambda$evalJs$3$com-dsh-deepseekchat-MainActivity(Ljava/lang/String;)V
    .locals 1

    .line 0
    if-eqz p1, :cond_0

    .line 362
    const-string v0, "null"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    const-string v0, "undefined"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_0

    const/4 p1, 0x1

    iput-boolean p1, p0, Lcom/dsh/deepseekchat/MainActivity;->insetsDelivered:Z

    :cond_0
    return-void
.end method

.method synthetic lambda$evalJs$4$com-dsh-deepseekchat-MainActivity(Ljava/lang/String;)V
    .locals 2

    .line 357
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    return-void

    .line 358
    :cond_0
    const-string v0, "window.__insets&&"

    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1

    .line 361
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda5;

    invoke-direct {v1, p0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda5;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {v0, p1, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void

    .line 365
    :cond_1
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    const/4 v1, 0x0

    invoke-virtual {v0, p1, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void
.end method

.method synthetic lambda$onActivityResult$9$com-dsh-deepseekchat-MainActivity(Ljava/util/ArrayList;Ljava/lang/String;)V
    .locals 16

    .line 0
    move-object/from16 v0, p0

    move-object/from16 v1, p2

    .line 1030
    const-string v2, ","

    .line 1033
    invoke-virtual/range {p1 .. p1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v3

    const/4 v4, 0x0

    move v5, v4

    move v6, v5

    :catchall_0
    :goto_0
    invoke-interface {v3}, Ljava/util/Iterator;->hasNext()Z

    move-result v7

    if-eqz v7, :cond_7

    invoke-interface {v3}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Landroid/net/Uri;

    const/4 v8, 0x6

    if-lt v5, v8, :cond_0

    add-int/lit8 v6, v6, 0x1

    goto :goto_0

    .line 1036
    :cond_0
    :try_start_0
    invoke-direct {v0, v7}, Lcom/dsh/deepseekchat/MainActivity;->pickDisplayName(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v8

    .line 1037
    invoke-virtual {v0}, Lcom/dsh/deepseekchat/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v9

    invoke-virtual {v9, v7}, Landroid/content/ContentResolver;->getType(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v9
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 1038
    const-string v10, "image"

    if-eqz v9, :cond_1

    :try_start_1
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v11

    if-eqz v11, :cond_3

    .line 1039
    :cond_1
    invoke-virtual {v10, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v9

    if-eqz v9, :cond_2

    const-string v9, "image/jpeg"

    goto :goto_1

    :cond_2
    const-string v9, "application/octet-stream"

    .line 1041
    :cond_3
    :goto_1
    invoke-virtual {v10, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v10

    if-eqz v10, :cond_4

    invoke-direct {v0, v7}, Lcom/dsh/deepseekchat/MainActivity;->readImageBase64(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v7

    goto :goto_2

    :cond_4
    invoke-direct {v0, v7}, Lcom/dsh/deepseekchat/MainActivity;->readRawBase64(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v7
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :goto_2
    if-nez v7, :cond_5

    goto :goto_0

    :cond_5
    add-int/lit8 v10, v5, 0x1

    move v11, v4

    move v12, v11

    .line 1044
    :goto_3
    :try_start_2
    invoke-virtual {v7}, Ljava/lang/String;->length()I

    move-result v13

    if-ge v11, v13, :cond_6

    .line 1045
    invoke-virtual {v7}, Ljava/lang/String;->length()I

    move-result v13

    const/high16 v14, 0x80000

    add-int/2addr v14, v11

    invoke-static {v13, v14}, Ljava/lang/Math;->min(II)I

    move-result v13

    invoke-virtual {v7, v11, v13}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v11

    .line 1046
    new-instance v13, Ljava/lang/StringBuilder;

    invoke-direct {v13}, Ljava/lang/StringBuilder;-><init>()V

    const-string v15, "window.__pick && window.__pick.chunk("

    invoke-virtual {v13, v15}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v5}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {v8}, Lcom/dsh/deepseekchat/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v15

    invoke-virtual {v13, v15}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 1047
    invoke-static {v9}, Lcom/dsh/deepseekchat/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v15

    invoke-virtual {v13, v15}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v12}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v15, ",\""

    invoke-virtual {v13, v15}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v11, "\")"

    invoke-virtual {v13, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v11

    .line 1046
    invoke-direct {v0, v11}, Lcom/dsh/deepseekchat/MainActivity;->evalJs(Ljava/lang/String;)V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    add-int/lit8 v12, v12, 0x1

    move v11, v14

    goto :goto_3

    :catchall_1
    :cond_6
    move v5, v10

    goto/16 :goto_0

    .line 1051
    :cond_7
    const-string v1, ")"

    if-nez v5, :cond_8

    invoke-virtual/range {p1 .. p1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_8

    .line 1052
    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "window.__pick && window.__pick.fail("

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    const-string v3, "\u8bfb\u53d6\u5931\u8d25\uff1a\u6587\u4ef6\u592a\u5927\u6216\u683c\u5f0f\u4e0d\u652f\u6301"

    invoke-static {v3}, Lcom/dsh/deepseekchat/MainActivity;->jsStr(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->evalJs(Ljava/lang/String;)V

    return-void

    .line 1055
    :cond_8
    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "window.__pick && window.__pick.end("

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->evalJs(Ljava/lang/String;)V

    return-void
.end method

.method synthetic lambda$onBackPressed$11$com-dsh-deepseekchat-MainActivity()V
    .locals 1

    .line 1121
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    invoke-static {p0}, Lcom/dsh/deepseekchat/MainActivity;->access$2401(Lcom/dsh/deepseekchat/MainActivity;)V

    return-void

    .line 1122
    :cond_0
    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z

    move-result v0

    if-eqz v0, :cond_1

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->goBack()V

    return-void

    .line 1123
    :cond_1
    invoke-static {p0}, Lcom/dsh/deepseekchat/MainActivity;->access$2501(Lcom/dsh/deepseekchat/MainActivity;)V

    return-void
.end method

.method synthetic lambda$onBackPressed$12$com-dsh-deepseekchat-MainActivity([Z)V
    .locals 2

    .line 0
    const/4 v0, 0x0

    .line 1118
    aget-boolean v1, p1, v0

    if-eqz v1, :cond_0

    return-void

    :cond_0
    const/4 v1, 0x1

    .line 1119
    aput-boolean v1, p1, v0

    .line 1120
    new-instance p1, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda2;

    invoke-direct {p1, p0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda2;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method synthetic lambda$onBackPressed$13$com-dsh-deepseekchat-MainActivity()V
    .locals 1

    .line 1137
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    invoke-static {p0}, Lcom/dsh/deepseekchat/MainActivity;->access$2201(Lcom/dsh/deepseekchat/MainActivity;)V

    return-void

    .line 1138
    :cond_0
    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z

    move-result v0

    if-eqz v0, :cond_1

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->goBack()V

    return-void

    .line 1139
    :cond_1
    invoke-static {p0}, Lcom/dsh/deepseekchat/MainActivity;->access$2301(Lcom/dsh/deepseekchat/MainActivity;)V

    return-void
.end method

.method synthetic lambda$onBackPressed$14$com-dsh-deepseekchat-MainActivity([ZLjava/lang/String;)V
    .locals 2

    .line 0
    const/4 v0, 0x0

    .line 1133
    aget-boolean v1, p1, v0

    if-eqz v1, :cond_0

    return-void

    .line 1134
    :cond_0
    const-string v1, "\"1\""

    invoke-virtual {v1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    const/4 v1, 0x1

    if-eqz p2, :cond_1

    aput-boolean v1, p1, v0

    return-void

    .line 1135
    :cond_1
    aput-boolean v1, p1, v0

    .line 1136
    new-instance p1, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda12;

    invoke-direct {p1, p0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda12;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method synthetic lambda$onCreate$0$com-dsh-deepseekchat-MainActivity(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;J)V
    .locals 0

    .line 0
    if-eqz p1, :cond_0

    .line 224
    const-string p2, "data:"

    invoke-virtual {p1, p2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p2

    if-eqz p2, :cond_0

    .line 225
    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->saveDataUrl(Ljava/lang/String;)V

    return-void

    :cond_0
    if-eqz p1, :cond_1

    .line 229
    :try_start_0
    new-instance p2, Landroid/content/Intent;

    const-string p3, "android.intent.action.VIEW"

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-direct {p2, p3, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    const/high16 p1, 0x10000000

    .line 230
    invoke-virtual {p2, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 231
    invoke-virtual {p0, p2}, Lcom/dsh/deepseekchat/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    .line 233
    :catch_0
    const-string p1, "\u6ca1\u6709\u53ef\u4ee5\u5904\u7406\u8fd9\u4e2a\u4e0b\u8f7d\u7684\u5e94\u7528"

    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->toastShort(Ljava/lang/String;)V

    :cond_1
    return-void
.end method

.method synthetic lambda$onResume$10$com-dsh-deepseekchat-MainActivity()V
    .locals 0

    .line 1085
    invoke-direct {p0}, Lcom/dsh/deepseekchat/MainActivity;->scheduleInsetsRetry()V

    return-void
.end method

.method synthetic lambda$saveDataUrl$6$com-dsh-deepseekchat-MainActivity(Ljava/lang/Exception;)V
    .locals 2

    .line 928
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "\u5bfc\u51fa\u5931\u8d25\uff1a"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    const/4 v0, 0x1

    invoke-static {p0, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    invoke-virtual {p1}, Landroid/widget/Toast;->show()V

    return-void
.end method

.method synthetic lambda$saveDataUrl$7$com-dsh-deepseekchat-MainActivity(Ljava/lang/String;)V
    .locals 1

    .line 0
    const/4 v0, 0x1

    .line 931
    invoke-static {p0, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    invoke-virtual {p1}, Landroid/widget/Toast;->show()V

    return-void
.end method

.method synthetic lambda$saveDataUrl$8$com-dsh-deepseekchat-MainActivity(Ljava/lang/String;Ljava/lang/String;)V
    .locals 10

    .line 903
    const-string v0, "utf-8"

    .line 0
    const-string v1, "\u5df2\u5bfc\u51fa\u5230 "

    const-string v2, "DeepSeekChat-"

    const/16 v3, 0x2c

    .line 903
    :try_start_0
    invoke-virtual {p1, v3}, Ljava/lang/String;->indexOf(I)I

    move-result v3

    if-gez v3, :cond_0

    return-void

    :cond_0
    const/4 v4, 0x0

    .line 905
    invoke-virtual {p1, v4, v3}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v5

    .line 906
    const-string v6, ";base64"

    invoke-virtual {v5, v6}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v6

    .line 908
    const-string v7, "application/json"

    const/16 v8, 0x3b

    .line 909
    invoke-virtual {v5, v8}, Ljava/lang/String;->indexOf(I)I

    move-result v8

    .line 910
    const-string v9, "data:"

    invoke-virtual {v5, v9}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    if-eqz v9, :cond_1

    const/4 v9, 0x5

    if-le v8, v9, :cond_1

    .line 911
    invoke-virtual {v5, v9, v8}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v7

    :cond_1
    add-int/lit8 v3, v3, 0x1

    .line 913
    invoke-virtual {p1, v3}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p1

    if-eqz v6, :cond_2

    .line 915
    invoke-static {p1, v4}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object p1

    goto :goto_0

    .line 916
    :cond_2
    invoke-static {p1, v0}, Ljava/net/URLDecoder;->decode(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1, v0}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object p1

    .line 917
    :goto_0
    invoke-static {v7}, Lcom/dsh/deepseekchat/MainActivity;->mimeExt(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 918
    new-instance v3, Ljava/text/SimpleDateFormat;

    const-string v4, "yyyyMMdd-HHmm"

    sget-object v5, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-direct {v3, v4, v5}, Ljava/text/SimpleDateFormat;-><init>(Ljava/lang/String;Ljava/util/Locale;)V

    new-instance v4, Ljava/util/Date;

    invoke-direct {v4}, Ljava/util/Date;-><init>()V

    invoke-virtual {v3, v4}, Ljava/text/SimpleDateFormat;->format(Ljava/util/Date;)Ljava/lang/String;

    move-result-object v3

    .line 919
    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    if-eqz p2, :cond_3

    .line 920
    invoke-virtual {p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_3

    .line 922
    const-string v2, "[\\/:*?\"<>|\n\r]+"

    const-string v3, "_"

    invoke-virtual {p2, v2, v3}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p2

    .line 923
    invoke-virtual {p2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_3

    move-object v0, p2

    .line 925
    :cond_3
    invoke-direct {p0, v0, p1, v7}, Lcom/dsh/deepseekchat/MainActivity;->saveToDownloads(Ljava/lang/String;[BLjava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-eqz p1, :cond_4

    .line 926
    new-instance p2, Ljava/lang/StringBuilder;

    invoke-direct {p2, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    goto :goto_1

    :cond_4
    const-string p1, "\u5bfc\u51fa\u5931\u8d25\uff1a\u65e0\u6cd5\u5199\u5165\u5b58\u50a8"
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 931
    :goto_1
    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda7;

    invoke-direct {p2, p0, p1}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda7;-><init>(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    invoke-virtual {p0, p2}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void

    :catch_0
    move-exception p1

    .line 928
    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda6;

    invoke-direct {p2, p0, p1}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/Exception;)V

    invoke-virtual {p0, p2}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method synthetic lambda$scheduleInsetsRetry$2$com-dsh-deepseekchat-MainActivity([ILandroid/os/Handler;[Ljava/lang/Runnable;)V
    .locals 2

    .line 313
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_1

    iget-boolean v0, p0, Lcom/dsh/deepseekchat/MainActivity;->insetsDelivered:Z

    if-eqz v0, :cond_0

    goto :goto_0

    .line 314
    :cond_0
    invoke-direct {p0}, Lcom/dsh/deepseekchat/MainActivity;->pushInsetsNow()V

    const/4 v0, 0x0

    .line 315
    aget v1, p1, v0

    add-int/lit8 v1, v1, 0x1

    aput v1, p1, v0

    const/16 p1, 0xf

    if-ge v1, p1, :cond_1

    .line 316
    aget-object p1, p3, v0

    const-wide/16 v0, 0x64

    invoke-virtual {p2, p1, v0, v1}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    :cond_1
    :goto_0
    return-void
.end method

.method synthetic lambda$setupImeAnimation$1$com-dsh-deepseekchat-MainActivity(Landroid/view/View;Landroid/view/WindowInsets;)Landroid/view/WindowInsets;
    .locals 2

    .line 260
    invoke-static {}, Landroid/view/WindowInsets$Type;->statusBars()I

    move-result p1

    invoke-static {}, Landroid/view/WindowInsets$Type;->displayCutout()I

    move-result v0

    or-int/2addr p1, v0

    .line 259
    invoke-virtual {p2, p1}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object p1

    iget p1, p1, Landroid/graphics/Insets;->top:I

    .line 261
    invoke-static {}, Landroid/view/WindowInsets$Type;->ime()I

    move-result v0

    invoke-virtual {p2, v0}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object v0

    iget v0, v0, Landroid/graphics/Insets;->bottom:I

    .line 262
    invoke-static {}, Landroid/view/WindowInsets$Type;->navigationBars()I

    move-result v1

    invoke-virtual {p2, v1}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object v1

    iget v1, v1, Landroid/graphics/Insets;->bottom:I

    .line 263
    invoke-direct {p0, p1, v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->pushInsetsJs(III)V

    return-object p2
.end method

.method synthetic lambda$toastShort$5$com-dsh-deepseekchat-MainActivity(Ljava/lang/String;)V
    .locals 1

    .line 0
    const/4 v0, 0x0

    .line 409
    :try_start_0
    invoke-static {p0, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    invoke-virtual {p1}, Landroid/widget/Toast;->show()V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :catchall_0
    return-void
.end method

.method protected onActivityResult(IILandroid/content/Intent;)V
    .locals 2

    const/16 v0, 0x3e9

    if-ne p1, v0, :cond_1

    .line 1006
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    if-eqz p1, :cond_0

    .line 1008
    invoke-static {p2, p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->parseResult(ILandroid/content/Intent;)[Landroid/net/Uri;

    move-result-object p2

    .line 1007
    invoke-interface {p1, p2}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    const/4 p1, 0x0

    .line 1009
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    :cond_0
    return-void

    :cond_1
    const/16 v0, 0x3ea

    if-ne p1, v0, :cond_5

    .line 1014
    new-instance p1, Ljava/util/ArrayList;

    invoke-direct {p1}, Ljava/util/ArrayList;-><init>()V

    if-eqz p3, :cond_4

    .line 1016
    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object p2

    if-eqz p2, :cond_3

    const/4 v0, 0x0

    .line 1018
    :goto_0
    invoke-virtual {p2}, Landroid/content/ClipData;->getItemCount()I

    move-result v1

    if-ge v0, v1, :cond_3

    .line 1019
    invoke-virtual {p2, v0}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/ClipData$Item;->getUri()Landroid/net/Uri;

    move-result-object v1

    if-eqz v1, :cond_2

    .line 1020
    invoke-virtual {p1, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_2
    add-int/lit8 v0, v0, 0x1

    goto :goto_0

    .line 1023
    :cond_3
    invoke-virtual {p1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result p2

    if-eqz p2, :cond_4

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p2

    if-eqz p2, :cond_4

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p2

    invoke-virtual {p1, p2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 1025
    :cond_4
    iget-object p2, p0, Lcom/dsh/deepseekchat/MainActivity;->nativePickKind:Ljava/lang/String;

    .line 1026
    new-instance p3, Ljava/lang/Thread;

    new-instance v0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda10;

    invoke-direct {v0, p0, p1, p2}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda10;-><init>(Lcom/dsh/deepseekchat/MainActivity;Ljava/util/ArrayList;Ljava/lang/String;)V

    invoke-direct {p3, v0}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    .line 1056
    invoke-virtual {p3}, Ljava/lang/Thread;->start()V

    return-void

    .line 1059
    :cond_5
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    return-void
.end method

.method public onBackPressed()V
    .locals 5

    .line 1115
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    return-void

    :cond_0
    const/4 v0, 0x1

    .line 1116
    new-array v0, v0, [Z

    const/4 v1, 0x0

    aput-boolean v1, v0, v1

    .line 1117
    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, v0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda0;-><init>(Lcom/dsh/deepseekchat/MainActivity;[Z)V

    .line 1128
    new-instance v2, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v3

    invoke-direct {v2, v3}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    const-wide/16 v3, 0x96

    invoke-virtual {v2, v1, v3, v4}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    .line 1130
    :try_start_0
    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    const-string v3, "(window.__androidBack ? window.__androidBack() : \'0\')"

    new-instance v4, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda1;

    invoke-direct {v4, p0, v0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda1;-><init>(Lcom/dsh/deepseekchat/MainActivity;[Z)V

    invoke-virtual {v2, v3, v4}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    return-void

    .line 1143
    :catchall_0
    invoke-interface {v1}, Ljava/lang/Runnable;->run()V

    return-void
.end method

.method public onConfigurationChanged(Landroid/content/res/Configuration;)V
    .locals 1

    .line 1070
    invoke-super {p0, p1}, Landroid/app/Activity;->onConfigurationChanged(Landroid/content/res/Configuration;)V

    .line 1073
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p1, :cond_0

    .line 1075
    :try_start_0
    invoke-virtual {p1}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object p1

    invoke-direct {p0}, Lcom/dsh/deepseekchat/MainActivity;->currentTextZoom()I

    move-result v0

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setTextZoom(I)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :catchall_0
    :cond_0
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 2

    .line 78
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 79
    new-instance p1, Landroid/webkit/WebView;

    invoke-direct {p1, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    .line 80
    invoke-virtual {p0, p1}, Lcom/dsh/deepseekchat/MainActivity;->setContentView(Landroid/view/View;)V

    .line 81
    invoke-direct {p0}, Lcom/dsh/deepseekchat/MainActivity;->setupImeAnimation()V

    .line 83
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p1}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object p1

    const/4 v0, 0x1

    .line 84
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    .line 85
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    .line 86
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setDatabaseEnabled(Z)V

    .line 87
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    .line 88
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    .line 89
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setLoadWithOverviewMode(Z)V

    .line 90
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setUseWideViewPort(Z)V

    const/4 v1, 0x0

    .line 91
    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V

    .line 93
    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setMixedContentMode(I)V

    .line 95
    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setSaveFormData(Z)V

    .line 96
    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setSavePassword(Z)V

    .line 97
    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setGeolocationEnabled(Z)V

    .line 98
    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setSupportMultipleWindows(Z)V

    .line 99
    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setJavaScriptCanOpenWindowsAutomatically(Z)V

    .line 100
    const-string v1, "utf-8"

    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setDefaultTextEncodingName(Ljava/lang/String;)V

    .line 102
    invoke-direct {p0}, Lcom/dsh/deepseekchat/MainActivity;->currentTextZoom()I

    move-result v1

    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setTextZoom(I)V

    .line 104
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt p1, v1, :cond_0

    .line 105
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    const/4 v1, 0x2

    invoke-virtual {p1, v1, v0}, Landroid/webkit/WebView;->setRendererPriorityPolicy(IZ)V

    .line 108
    :cond_0
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/dsh/deepseekchat/MainActivity$1;

    invoke-direct {v0, p0}, Lcom/dsh/deepseekchat/MainActivity$1;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    .line 147
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/dsh/deepseekchat/MainActivity$2;

    invoke-direct {v0, p0}, Lcom/dsh/deepseekchat/MainActivity$2;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    .line 222
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda13;

    invoke-direct {v0, p0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setDownloadListener(Landroid/webkit/DownloadListener;)V

    .line 238
    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getResources()Landroid/content/res/Resources;

    move-result-object p1

    const/high16 v0, 0x7f010000

    invoke-virtual {p0}, Lcom/dsh/deepseekchat/MainActivity;->getTheme()Landroid/content/res/Resources$Theme;

    move-result-object v1

    invoke-virtual {p1, v0, v1}, Landroid/content/res/Resources;->getColor(ILandroid/content/res/Resources$Theme;)I

    move-result p1

    .line 239
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0, p1}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    .line 241
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;

    const/4 v1, 0x0

    invoke-direct {v0, p0, v1}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;-><init>(Lcom/dsh/deepseekchat/MainActivity;Lcom/dsh/deepseekchat/MainActivity$1;)V

    const-string v1, "DshNative"

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    .line 242
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    const-string v0, "https://appassets.local/index.html"

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    return-void
.end method

.method protected onDestroy()V
    .locals 3

    .line 1093
    :try_start_0
    new-instance v0, Ljava/util/ArrayList;

    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity;->activeStreams:Ljava/util/concurrent/ConcurrentHashMap;

    invoke-virtual {v1}, Ljava/util/concurrent/ConcurrentHashMap;->keySet()Ljava/util/concurrent/ConcurrentHashMap$KeySetView;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :catchall_0
    :goto_0
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Ljava/lang/Integer;

    .line 1094
    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity;->activeStreams:Ljava/util/concurrent/ConcurrentHashMap;

    invoke-virtual {v2, v1}, Ljava/util/concurrent/ConcurrentHashMap;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 1095
    :try_start_1
    check-cast v1, Ljava/net/HttpURLConnection;

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto :goto_0

    :catchall_1
    :cond_0
    const/4 v0, 0x0

    .line 1098
    iput-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    .line 1099
    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v1, :cond_2

    .line 1101
    :try_start_2
    invoke-virtual {v1}, Landroid/webkit/WebView;->getParent()Landroid/view/ViewParent;

    move-result-object v1

    check-cast v1, Landroid/view/ViewGroup;

    if-eqz v1, :cond_1

    .line 1102
    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_2

    .line 1104
    :catchall_2
    :cond_1
    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v1}, Landroid/webkit/WebView;->stopLoading()V

    .line 1105
    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    const-string v2, "about:blank"

    invoke-virtual {v1, v2}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    .line 1106
    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v1}, Landroid/webkit/WebView;->destroy()V

    .line 1107
    iput-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    .line 1109
    :cond_2
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    return-void
.end method

.method protected onPause()V
    .locals 1

    .line 1064
    invoke-super {p0}, Landroid/app/Activity;->onPause()V

    .line 1065
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V

    :cond_0
    return-void
.end method

.method protected onResume()V
    .locals 2

    .line 1082
    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    .line 1083
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V

    .line 1085
    :cond_0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_1

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda8;

    invoke-direct {v1, p0}, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda8;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    :cond_1
    return-void
.end method
