.class Lcom/dsh/deepseekchat/MainActivity$2;
.super Landroid/webkit/WebChromeClient;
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

    .line 147
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V

    return-void
.end method

.method static synthetic lambda$onJsAlert$0(Landroid/webkit/JsResult;Landroid/content/DialogInterface;I)V
    .locals 0

    .line 184
    invoke-virtual {p0}, Landroid/webkit/JsResult;->confirm()V

    return-void
.end method

.method static synthetic lambda$onJsAlert$1(Landroid/webkit/JsResult;Landroid/content/DialogInterface;)V
    .locals 0

    .line 185
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void
.end method

.method static synthetic lambda$onJsConfirm$2(Landroid/webkit/JsResult;Landroid/content/DialogInterface;I)V
    .locals 0

    .line 194
    invoke-virtual {p0}, Landroid/webkit/JsResult;->confirm()V

    return-void
.end method

.method static synthetic lambda$onJsConfirm$3(Landroid/webkit/JsResult;Landroid/content/DialogInterface;I)V
    .locals 0

    .line 195
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void
.end method

.method static synthetic lambda$onJsConfirm$4(Landroid/webkit/JsResult;Landroid/content/DialogInterface;)V
    .locals 0

    .line 196
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void
.end method

.method static synthetic lambda$onJsPrompt$5(Landroid/webkit/JsPromptResult;Landroid/widget/EditText;Landroid/content/DialogInterface;I)V
    .locals 0

    .line 213
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p0, p1}, Landroid/webkit/JsPromptResult;->confirm(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic lambda$onJsPrompt$6(Landroid/webkit/JsPromptResult;Landroid/content/DialogInterface;I)V
    .locals 0

    .line 214
    invoke-virtual {p0}, Landroid/webkit/JsPromptResult;->cancel()V

    return-void
.end method

.method static synthetic lambda$onJsPrompt$7(Landroid/webkit/JsPromptResult;Landroid/content/DialogInterface;)V
    .locals 0

    .line 215
    invoke-virtual {p0}, Landroid/webkit/JsPromptResult;->cancel()V

    return-void
.end method


# virtual methods
.method public onJsAlert(Landroid/webkit/WebView;Ljava/lang/String;Ljava/lang/String;Landroid/webkit/JsResult;)Z
    .locals 0

    .line 182
    new-instance p1, Landroid/app/AlertDialog$Builder;

    iget-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p1, p2}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;)V

    .line 183
    invoke-virtual {p1, p3}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda6;

    invoke-direct {p2, p4}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda6;-><init>(Landroid/webkit/JsResult;)V

    .line 184
    const-string p3, "\u597d"

    invoke-virtual {p1, p3, p2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda7;

    invoke-direct {p2, p4}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda7;-><init>(Landroid/webkit/JsResult;)V

    .line 185
    invoke-virtual {p1, p2}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    .line 186
    invoke-virtual {p1}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    const/4 p1, 0x1

    return p1
.end method

.method public onJsConfirm(Landroid/webkit/WebView;Ljava/lang/String;Ljava/lang/String;Landroid/webkit/JsResult;)Z
    .locals 0

    .line 192
    new-instance p1, Landroid/app/AlertDialog$Builder;

    iget-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p1, p2}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;)V

    .line 193
    invoke-virtual {p1, p3}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda0;

    invoke-direct {p2, p4}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda0;-><init>(Landroid/webkit/JsResult;)V

    .line 194
    const-string p3, "\u786e\u5b9a"

    invoke-virtual {p1, p3, p2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda1;

    invoke-direct {p2, p4}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda1;-><init>(Landroid/webkit/JsResult;)V

    .line 195
    const-string p3, "\u53d6\u6d88"

    invoke-virtual {p1, p3, p2}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance p2, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda2;

    invoke-direct {p2, p4}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda2;-><init>(Landroid/webkit/JsResult;)V

    .line 196
    invoke-virtual {p1, p2}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    .line 197
    invoke-virtual {p1}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    const/4 p1, 0x1

    return p1
.end method

.method public onJsPrompt(Landroid/webkit/WebView;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Landroid/webkit/JsPromptResult;)Z
    .locals 1

    .line 204
    new-instance p1, Landroid/widget/EditText;

    iget-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p1, p2}, Landroid/widget/EditText;-><init>(Landroid/content/Context;)V

    const/4 p2, 0x1

    .line 205
    invoke-virtual {p1, p2}, Landroid/widget/EditText;->setSingleLine(Z)V

    if-eqz p4, :cond_0

    .line 207
    invoke-virtual {p1, p4}, Landroid/widget/EditText;->setText(Ljava/lang/CharSequence;)V

    .line 208
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p4

    invoke-interface {p4}, Landroid/text/Editable;->length()I

    move-result p4

    invoke-virtual {p1, p4}, Landroid/widget/EditText;->setSelection(I)V

    .line 210
    :cond_0
    new-instance p4, Landroid/app/AlertDialog$Builder;

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p4, v0}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;)V

    .line 211
    invoke-virtual {p4, p3}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p3

    .line 212
    invoke-virtual {p3, p1}, Landroid/app/AlertDialog$Builder;->setView(Landroid/view/View;)Landroid/app/AlertDialog$Builder;

    move-result-object p3

    new-instance p4, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda3;

    invoke-direct {p4, p5, p1}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda3;-><init>(Landroid/webkit/JsPromptResult;Landroid/widget/EditText;)V

    .line 213
    const-string p1, "\u786e\u5b9a"

    invoke-virtual {p3, p1, p4}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance p3, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda4;

    invoke-direct {p3, p5}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda4;-><init>(Landroid/webkit/JsPromptResult;)V

    .line 214
    const-string p4, "\u53d6\u6d88"

    invoke-virtual {p1, p4, p3}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance p3, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda5;

    invoke-direct {p3, p5}, Lcom/dsh/deepseekchat/MainActivity$2$$ExternalSyntheticLambda5;-><init>(Landroid/webkit/JsPromptResult;)V

    .line 215
    invoke-virtual {p1, p3}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    .line 216
    invoke-virtual {p1}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    return p2
.end method

.method public onShowFileChooser(Landroid/webkit/WebView;Landroid/webkit/ValueCallback;Landroid/webkit/WebChromeClient$FileChooserParams;)Z
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Landroid/webkit/WebView;",
            "Landroid/webkit/ValueCallback<",
            "[",
            "Landroid/net/Uri;",
            ">;",
            "Landroid/webkit/WebChromeClient$FileChooserParams;",
            ")Z"
        }
    .end annotation

    .line 151
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {p1}, Lcom/dsh/deepseekchat/MainActivity;->access$400(Lcom/dsh/deepseekchat/MainActivity;)Landroid/webkit/ValueCallback;

    move-result-object p1

    const/4 v0, 0x0

    if-eqz p1, :cond_0

    .line 152
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {p1}, Lcom/dsh/deepseekchat/MainActivity;->access$400(Lcom/dsh/deepseekchat/MainActivity;)Landroid/webkit/ValueCallback;

    move-result-object p1

    invoke-interface {p1, v0}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    .line 154
    :cond_0
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$402(Lcom/dsh/deepseekchat/MainActivity;Landroid/webkit/ValueCallback;)Landroid/webkit/ValueCallback;

    .line 157
    :try_start_0
    invoke-virtual {p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->createIntent()Landroid/content/Intent;

    move-result-object p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_0

    :catchall_0
    move-object p1, v0

    :goto_0
    const/4 p2, 0x1

    if-nez p1, :cond_1

    .line 160
    new-instance p1, Landroid/content/Intent;

    const-string p3, "android.intent.action.GET_CONTENT"

    invoke-direct {p1, p3}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 161
    const-string p3, "android.intent.category.OPENABLE"

    invoke-virtual {p1, p3}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    .line 162
    const-string p3, "*/*"

    invoke-virtual {p1, p3}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 163
    const-string p3, "android.intent.extra.ALLOW_MULTIPLE"

    invoke-virtual {p1, p3, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 165
    :cond_1
    invoke-virtual {p1, p2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 167
    :try_start_1
    iget-object p3, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    const/16 v1, 0x3e9

    invoke-virtual {p3, p1, v1}, Lcom/dsh/deepseekchat/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    return p2

    :catchall_1
    move-exception p1

    .line 169
    iget-object p3, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {p3, v0}, Lcom/dsh/deepseekchat/MainActivity;->access$402(Lcom/dsh/deepseekchat/MainActivity;Landroid/webkit/ValueCallback;)Landroid/webkit/ValueCallback;

    .line 170
    iget-object p3, p0, Lcom/dsh/deepseekchat/MainActivity$2;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "\u6253\u4e0d\u5f00\u6587\u4ef6\u9009\u62e9\u5668\uff1a"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    .line 171
    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 170
    invoke-static {p3, p1, p2}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    .line 171
    invoke-virtual {p1}, Landroid/widget/Toast;->show()V

    const/4 p1, 0x0

    return p1
.end method
