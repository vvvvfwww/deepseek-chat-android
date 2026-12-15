.class public final synthetic Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Landroid/webkit/ValueCallback;


# instance fields
.field public final synthetic f$0:Lcom/dsh/deepseekchat/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda5;->f$0:Lcom/dsh/deepseekchat/MainActivity;

    return-void
.end method


# virtual methods
.method public final onReceiveValue(Ljava/lang/Object;)V
    .locals 1

    .line 0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$$ExternalSyntheticLambda5;->f$0:Lcom/dsh/deepseekchat/MainActivity;

    check-cast p1, Ljava/lang/String;

    invoke-virtual {v0, p1}, Lcom/dsh/deepseekchat/MainActivity;->lambda$evalJs$3$com-dsh-deepseekchat-MainActivity(Ljava/lang/String;)V

    return-void
.end method
