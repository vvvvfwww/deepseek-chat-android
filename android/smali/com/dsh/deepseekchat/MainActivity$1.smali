.class Lcom/dsh/deepseekchat/MainActivity$1;
.super Landroid/webkit/WebViewClient;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/dsh/deepseekchat/MainActivity;->onCreate(Landroid/os/Bundle;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/dsh/deepseekchat/MainActivity;


# direct methods
.method constructor <init>(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 0

    .line 108
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$1;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method synthetic lambda$onPageFinished$0$com-dsh-deepseekchat-MainActivity$1()V
    .locals 1

    .line 143
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$1;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$300(Lcom/dsh/deepseekchat/MainActivity;)V

    return-void
.end method

.method public onPageFinished(Landroid/webkit/WebView;Ljava/lang/String;)V
    .locals 1

    .line 139
    invoke-super {p0, p1, p2}, Landroid/webkit/WebViewClient;->onPageFinished(Landroid/webkit/WebView;Ljava/lang/String;)V

    .line 140
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$1;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$202(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 143
    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$1$$ExternalSyntheticLambda0;

    invoke-direct {p2, p0}, Lcom/dsh/deepseekchat/MainActivity$1$$ExternalSyntheticLambda0;-><init>(Lcom/dsh/deepseekchat/MainActivity$1;)V

    invoke-virtual {p1, p2}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    return-void
.end method

.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .locals 3

    .line 111
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object v0

    .line 112
    const-string v1, "https"

    invoke-virtual {v0}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_0

    const-string v1, "appassets.local"

    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_0

    .line 113
    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity$1;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v0

    invoke-static {v1, v0}, Lcom/dsh/deepseekchat/MainActivity;->access$000(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    if-eqz v0, :cond_0

    return-object v0

    .line 116
    :cond_0
    invoke-super {p0, p1, p2}, Landroid/webkit/WebViewClient;->shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;

    move-result-object p1

    return-object p1
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .locals 1

    .line 121
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    .line 122
    invoke-virtual {p1}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object p2

    if-nez p2, :cond_0

    const-string p2, ""

    goto :goto_0

    :cond_0
    invoke-virtual {p1}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object p2

    .line 124
    :goto_0
    const-string v0, "https"

    invoke-virtual {v0, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_1

    const-string p2, "appassets.local"

    invoke-virtual {p1}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_1

    const/4 p1, 0x0

    return p1

    .line 128
    :cond_1
    :try_start_0
    new-instance p2, Landroid/content/Intent;

    const-string v0, "android.intent.action.VIEW"

    invoke-direct {p2, v0, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    const/high16 p1, 0x10000000

    .line 129
    invoke-virtual {p2, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 130
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$1;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_1

    .line 132
    :catch_0
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$1;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    const-string p2, "\u6ca1\u6709\u53ef\u4ee5\u6253\u5f00\u8fd9\u4e2a\u94fe\u63a5\u7684\u5e94\u7528"

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    :goto_1
    const/4 p1, 0x1

    return p1
.end method
