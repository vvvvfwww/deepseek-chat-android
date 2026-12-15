.class public final synthetic Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Landroid/webkit/ValueCallback;


# instance fields
.field public final synthetic f$0:Lcom/dsh/deepseekchat/MainActivity;

.field public final synthetic f$1:[Z


# direct methods
.method public synthetic constructor <init>(Lcom/dsh/deepseekchat/MainActivity;[Z)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda1;->f$0:Lcom/dsh/deepseekchat/MainActivity;

    iput-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda1;->f$1:[Z

    return-void
.end method


# virtual methods
.method public final onReceiveValue(Ljava/lang/Object;)V
    .locals 2

    .line 0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda1;->f$0:Lcom/dsh/deepseekchat/MainActivity;

    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda1;->f$1:[Z

    check-cast p1, Ljava/lang/String;

    invoke-virtual {v0, v1, p1}, Lcom/dsh/deepseekchat/MainActivity;->lambda$onBackPressed$14$com-dsh-deepseekchat-MainActivity([ZLjava/lang/String;)V

    return-void
.end method
