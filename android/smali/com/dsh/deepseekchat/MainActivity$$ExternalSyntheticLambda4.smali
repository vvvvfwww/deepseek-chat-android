.class public final synthetic Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Lcom/dsh/deepseekchat/MainActivity;

.field public final synthetic f$1:[I

.field public final synthetic f$2:Landroid/os/Handler;

.field public final synthetic f$3:[Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Lcom/dsh/deepseekchat/MainActivity;[ILandroid/os/Handler;[Ljava/lang/Runnable;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$0:Lcom/dsh/deepseekchat/MainActivity;

    iput-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$1:[I

    iput-object p3, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$2:Landroid/os/Handler;

    iput-object p4, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$3:[Ljava/lang/Runnable;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 4

    .line 0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$0:Lcom/dsh/deepseekchat/MainActivity;

    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$1:[I

    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$2:Landroid/os/Handler;

    iget-object v3, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda4;->f$3:[Ljava/lang/Runnable;

    invoke-virtual {v0, v1, v2, v3}, Lcom/dsh/deepseekchat/MainActivity;->lambda$scheduleInsetsRetry$2$com-dsh-deepseekchat-MainActivity([ILandroid/os/Handler;[Ljava/lang/Runnable;)V

    return-void
.end method
