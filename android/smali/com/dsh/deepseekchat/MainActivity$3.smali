.class Lcom/dsh/deepseekchat/MainActivity$3;
.super Landroid/view/WindowInsetsAnimation$Callback;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/dsh/deepseekchat/MainActivity;->setupImeAnimation()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/dsh/deepseekchat/MainActivity;


# direct methods
.method constructor <init>(Lcom/dsh/deepseekchat/MainActivity;I)V
    .locals 0

    .line 268
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$3;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p0, p2}, Landroid/view/WindowInsetsAnimation$Callback;-><init>(I)V

    return-void
.end method


# virtual methods
.method public onProgress(Landroid/view/WindowInsets;Ljava/util/List;)Landroid/view/WindowInsets;
    .locals 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Landroid/view/WindowInsets;",
            "Ljava/util/List<",
            "Landroid/view/WindowInsetsAnimation;",
            ">;)",
            "Landroid/view/WindowInsets;"
        }
    .end annotation

    .line 272
    invoke-static {}, Landroid/view/WindowInsets$Type;->ime()I

    move-result p2

    invoke-virtual {p1, p2}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object p2

    iget p2, p2, Landroid/graphics/Insets;->bottom:I

    .line 273
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$3;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$600(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v0

    if-eq p2, v0, :cond_0

    .line 274
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$3;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$602(Lcom/dsh/deepseekchat/MainActivity;I)I

    .line 275
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$3;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$700(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v1

    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity$3;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v2}, Lcom/dsh/deepseekchat/MainActivity;->access$800(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v2

    invoke-static {v0, v1, p2, v2}, Lcom/dsh/deepseekchat/MainActivity;->access$900(Lcom/dsh/deepseekchat/MainActivity;III)V

    :cond_0
    return-object p1
.end method
