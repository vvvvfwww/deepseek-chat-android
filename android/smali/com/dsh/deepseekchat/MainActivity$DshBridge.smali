.class Lcom/dsh/deepseekchat/MainActivity$DshBridge;
.super Ljava/lang/Object;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/dsh/deepseekchat/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x2
    name = "DshBridge"
.end annotation


# instance fields
.field final synthetic this$0:Lcom/dsh/deepseekchat/MainActivity;

.field private final cancelledStreams:Ljava/util/concurrent/ConcurrentHashMap;


# direct methods
.method private constructor <init>(Lcom/dsh/deepseekchat/MainActivity;)V
    .locals 1

    .line 432
    iput-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    new-instance v0, Ljava/util/concurrent/ConcurrentHashMap;

    invoke-direct {v0}, Ljava/util/concurrent/ConcurrentHashMap;-><init>()V

    iput-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->cancelledStreams:Ljava/util/concurrent/ConcurrentHashMap;

    return-void
.end method

.method synthetic constructor <init>(Lcom/dsh/deepseekchat/MainActivity;Lcom/dsh/deepseekchat/MainActivity$1;)V
    .locals 0

    .line 432
    invoke-direct {p0, p1}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;-><init>(Lcom/dsh/deepseekchat/MainActivity;)V

    return-void
.end method

.method private isCancelled(I)Z
    .locals 2

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->cancelledStreams:Ljava/util/concurrent/ConcurrentHashMap;

    invoke-static {p1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/util/concurrent/ConcurrentHashMap;->containsKey(Ljava/lang/Object;)Z

    move-result v0

    return v0
.end method

.method private clearCancelled(I)V
    .locals 2

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->cancelledStreams:Ljava/util/concurrent/ConcurrentHashMap;

    invoke-static {p1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/util/concurrent/ConcurrentHashMap;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    return-void
.end method

.method private isConnAbort(Ljava/lang/Throwable;)Z
    .locals 2

    .line 704
    instance-of v0, p1, Ljava/net/SocketException;

    const/4 v1, 0x1

    if-eqz v0, :cond_0

    return v1

    .line 705
    :cond_0
    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    if-eqz p1, :cond_2

    .line 706
    const-string v0, "connection abort"

    invoke-virtual {p1, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "Connection reset"

    invoke-virtual {p1, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "ECONNRESET"

    .line 707
    invoke-virtual {p1, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "ECONNABORTED"

    invoke-virtual {p1, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p1

    if-eqz p1, :cond_2

    :cond_1
    return v1

    :cond_2
    const/4 p1, 0x0

    return p1
.end method


# virtual methods
.method public abortChat(I)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 772
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->cancelledStreams:Ljava/util/concurrent/ConcurrentHashMap;

    invoke-static {p1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v1

    sget-object v2, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    invoke-virtual {v0, v1, v2}, Ljava/util/concurrent/ConcurrentHashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1400(Lcom/dsh/deepseekchat/MainActivity;)Ljava/util/concurrent/ConcurrentHashMap;

    move-result-object v0

    invoke-static {p1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/util/concurrent/ConcurrentHashMap;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Ljava/net/HttpURLConnection;

    if-eqz p1, :cond_0

    .line 773
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_0
    return-void
.end method

.method public chatStream(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .locals 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 637
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 639
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance p2, Ljava/lang/StringBuilder;

    const-string p3, "window.__stream.fail("

    invoke-direct {p2, p3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p3, ", "

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p3, "\u5f53\u524d\u9875\u9762\u4e0d\u5141\u8bb8\u53d1\u8d77\u8bf7\u6c42"

    invoke-static {p3}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p3

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p3, ")"

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void

    .line 642
    :cond_0
    new-instance v0, Ljava/lang/Thread;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda7;

    move-object v2, p0

    move-object v3, p1

    move-object v4, p2

    move-object v5, p3

    move v6, p4

    invoke-direct/range {v1 .. v6}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda7;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V

    invoke-direct {v0, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    .line 699
    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method public getInsets()Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 489
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    const-string v2, ""

    if-ge v0, v1, :cond_0

    return-object v2

    .line 490
    :cond_0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$700(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v0

    if-ltz v0, :cond_2

    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$800(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v0

    if-gez v0, :cond_1

    goto :goto_0

    .line 491
    :cond_1
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v1}, Lcom/dsh/deepseekchat/MainActivity;->access$700(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, ","

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v2}, Lcom/dsh/deepseekchat/MainActivity;->access$600(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v2

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v1}, Lcom/dsh/deepseekchat/MainActivity;->access$800(Lcom/dsh/deepseekchat/MainActivity;)I

    move-result v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    :cond_2
    :goto_0
    return-object v2
.end method

.method public getModels(Ljava/lang/String;Ljava/lang/String;I)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 552
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 554
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance p2, Ljava/lang/StringBuilder;

    const-string v0, "window.__http.fail("

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p3, ", "

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p3, "\u5f53\u524d\u9875\u9762\u4e0d\u5141\u8bb8\u53d1\u8d77\u8bf7\u6c42"

    invoke-static {p3}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p3

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p3, ")"

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void

    .line 557
    :cond_0
    new-instance v0, Ljava/lang/Thread;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda3;

    invoke-direct {v1, p0, p1, p2, p3}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda3;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;Ljava/lang/String;I)V

    invoke-direct {v0, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    .line 587
    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method public httpPost(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .locals 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 596
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 598
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance p2, Ljava/lang/StringBuilder;

    const-string p3, "window.__http.fail("

    invoke-direct {p2, p3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p3, ", "

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p3, "\u5f53\u524d\u9875\u9762\u4e0d\u5141\u8bb8\u53d1\u8d77\u8bf7\u6c42"

    invoke-static {p3}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p3

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p3, ")"

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void

    .line 601
    :cond_0
    new-instance v0, Ljava/lang/Thread;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda2;

    move-object v2, p0

    move-object v3, p1

    move-object v4, p2

    move-object v5, p3

    move v6, p4

    invoke-direct/range {v1 .. v6}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda2;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V

    invoke-direct {v0, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    .line 632
    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method synthetic lambda$chatStream$8$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .locals 16

    .line 0
    move-object/from16 v1, p0

    move-object/from16 v2, p2

    move-object/from16 v3, p3

    move/from16 v4, p4

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->isCancelled(I)Z

    move-result v0

    if-eqz v0, :cond_fix0

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->clearCancelled(I)V

    return-void

    :cond_fix0

    .line 643
    const-string v5, ", "

    const-string v6, "window.__stream.fail("

    const-string v7, ")"

    move-object/from16 v10, p1

    const/4 v11, 0x0

    const/4 v12, 0x0

    const/4 v13, 0x0

    .line 649
    :goto_0
    :try_start_0
    iget-object v0, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0, v10, v2, v3}, Lcom/dsh/deepseekchat/MainActivity;->access$1600(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/net/HttpURLConnection;

    move-result-object v12

    .line 650
    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v0

    const/16 v15, 0x194

    if-ne v0, v15, :cond_0

    .line 652
    iget-object v15, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v15, v10}, Lcom/dsh/deepseekchat/MainActivity;->access$1700(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Z

    move-result v15

    if-nez v15, :cond_0

    .line 653
    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 654
    const-string v0, "/chat/completions"

    const-string v15, "/v1/chat/completions"

    invoke-virtual {v10, v0, v15}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v10

    .line 655
    iget-object v0, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0, v10, v2, v3}, Lcom/dsh/deepseekchat/MainActivity;->access$1600(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/net/HttpURLConnection;

    move-result-object v12

    .line 656
    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v0

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->isCancelled(I)Z

    move-result v8

    if-eqz v8, :cond_fix1

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->clearCancelled(I)V

    goto/16 :goto_6

    :cond_fix1

    .line 658
    :cond_0
    div-int/lit8 v15, v0, 0x64

    const/4 v9, 0x2

    if-eq v15, v9, :cond_2

    .line 659
    iget-object v9, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v15

    if-nez v15, :cond_1

    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v15

    goto :goto_1

    :cond_1
    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v15

    :goto_1
    invoke-static {v9, v15}, Lcom/dsh/deepseekchat/MainActivity;->access$1800(Lcom/dsh/deepseekchat/MainActivity;Ljava/io/InputStream;)Ljava/lang/String;

    move-result-object v9

    .line 660
    iget-object v15, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v14, Ljava/lang/StringBuilder;

    invoke-direct {v14}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v14, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {v0, v9}, Lcom/dsh/deepseekchat/MainActivity;->access$1900(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v14, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v15, v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    if-eqz v12, :cond_a

    goto/16 :goto_6

    .line 663
    :cond_2
    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->isCancelled(I)Z

    move-result v8

    if-eqz v8, :cond_fix2

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->clearCancelled(I)V

    goto/16 :goto_6

    :cond_fix2

    iget-object v0, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1400(Lcom/dsh/deepseekchat/MainActivity;)Ljava/util/concurrent/ConcurrentHashMap;

    move-result-object v0

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v14

    invoke-virtual {v0, v14, v12}, Ljava/util/concurrent/ConcurrentHashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 664
    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v0

    const/16 v14, 0x2000

    .line 665
    new-array v14, v14, [B

    .line 667
    :goto_2
    invoke-virtual {v0, v14}, Ljava/io/InputStream;->read([B)I

    move-result v15

    const/4 v9, -0x1

    if-eq v15, v9, :cond_4

    .line 668
    iget-object v9, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v9}, Lcom/dsh/deepseekchat/MainActivity;->access$1400(Lcom/dsh/deepseekchat/MainActivity;)Ljava/util/concurrent/ConcurrentHashMap;

    move-result-object v9

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v8

    invoke-virtual {v9, v8}, Ljava/util/concurrent/ConcurrentHashMap;->containsKey(Ljava/lang/Object;)Z

    move-result v8
    :try_end_0
    .catch Ljava/io/IOException; {:try_start_0 .. :try_end_0} :catch_3
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-nez v8, :cond_3

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->clearCancelled(I)V

    if-eqz v12, :cond_a

    goto/16 :goto_6

    :cond_3
    const/4 v8, 0x0

    .line 671
    :try_start_1
    invoke-static {v14, v8, v15}, Ljava/util/Arrays;->copyOfRange([BII)[B

    move-result-object v9

    const/4 v11, 0x2

    .line 670
    invoke-static {v9, v11}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v9

    .line 672
    iget-object v15, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    const-string v11, "window.__stream.chunk("

    invoke-virtual {v8, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v11, ", \""

    invoke-virtual {v8, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v9, "\")"

    invoke-virtual {v8, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    invoke-static {v15, v8}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    :try_end_1
    .catch Ljava/io/IOException; {:try_start_1 .. :try_end_1} :catch_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    const/4 v9, 0x2

    const/4 v11, 0x1

    goto :goto_2

    :catch_0
    move-exception v0

    const/4 v11, 0x1

    goto :goto_4

    :catch_1
    move-exception v0

    const/4 v11, 0x1

    goto :goto_3

    .line 674
    :cond_4
    :try_start_2
    invoke-virtual {v0}, Ljava/io/InputStream;->close()V

    .line 675
    iget-object v0, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1400(Lcom/dsh/deepseekchat/MainActivity;)Ljava/util/concurrent/ConcurrentHashMap;

    move-result-object v0

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v8

    invoke-virtual {v0, v8}, Ljava/util/concurrent/ConcurrentHashMap;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->clearCancelled(I)V

    if-eqz v0, :cond_5

    .line 676
    iget-object v0, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    const-string v9, "window.__stream.done("

    invoke-virtual {v8, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    invoke-static {v0, v8}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    :try_end_2
    .catch Ljava/io/IOException; {:try_start_2 .. :try_end_2} :catch_3
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    :cond_5
    if-eqz v12, :cond_a

    goto/16 :goto_6

    :catchall_0
    move-exception v0

    goto/16 :goto_7

    :catch_2
    move-exception v0

    goto :goto_4

    :catch_3
    move-exception v0

    :goto_3
    if-eqz v12, :cond_6

    .line 682
    :try_start_3
    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->disconnect()V

    const/4 v12, 0x0

    .line 683
    :cond_6
    iget-object v8, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v8}, Lcom/dsh/deepseekchat/MainActivity;->access$1400(Lcom/dsh/deepseekchat/MainActivity;)Ljava/util/concurrent/ConcurrentHashMap;

    move-result-object v8

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v9

    invoke-virtual {v8, v9}, Ljava/util/concurrent/ConcurrentHashMap;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->clearCancelled(I)V

    if-nez v11, :cond_7

    const/4 v8, 0x1

    if-ge v13, v8, :cond_7

    .line 684
    invoke-direct {v1, v4}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->isCancelled(I)Z

    move-result v8

    if-nez v8, :cond_fix3

    goto :cond_7

    :cond_fix3
    invoke-direct {v1, v0}, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->isConnAbort(Ljava/lang/Throwable;)Z

    move-result v8

    if-eqz v8, :cond_7

    const-wide/16 v8, 0x320

    .line 686
    invoke-static {v8, v9}, Ljava/lang/Thread;->sleep(J)V

    add-int/lit8 v13, v13, 0x1

    goto/16 :goto_0

    .line 685
    :cond_7
    throw v0
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    .line 690
    :goto_4
    :try_start_4
    iget-object v2, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v2}, Lcom/dsh/deepseekchat/MainActivity;->access$1400(Lcom/dsh/deepseekchat/MainActivity;)Ljava/util/concurrent/ConcurrentHashMap;

    move-result-object v2

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/util/concurrent/ConcurrentHashMap;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v2

    if-eqz v2, :cond_9

    if-eqz v11, :cond_8

    .line 692
    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u8fde\u63a5\u88ab\u4e2d\u65ad\uff08\u5df2\u6536\u5230\u90e8\u5206\u5185\u5bb9\uff09\uff0c\u8bf7\u70b9\u91cd\u8bd5\uff1a"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_5

    .line 693
    :cond_8
    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u65e0\u6cd5\u8fde\u63a5\uff08\u7f51\u7edc\u9519\u8bef\uff09\uff1a"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 694
    :goto_5
    iget-object v2, v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v2, v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    :cond_9
    if-eqz v12, :cond_a

    .line 697
    :goto_6
    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_a
    return-void

    :goto_7
    if-eqz v12, :cond_b

    invoke-virtual {v12}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 698
    :cond_b
    throw v0
.end method

.method synthetic lambda$getModels$6$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;Ljava/lang/String;I)V
    .locals 10

    .line 558
    const-string v0, ""

    if-nez p1, :cond_0

    goto :goto_0

    :cond_0
    const-string v1, "/+$"

    invoke-virtual {p1, v1, v0}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 559
    :goto_0
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {p1, v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1700(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Z

    move-result p1

    const-string v1, "/models"

    const/4 v2, 0x2

    const/4 v3, 0x1

    const/4 v4, 0x0

    if-eqz p1, :cond_1

    .line 560
    new-array p1, v3, [Ljava/lang/String;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    aput-object v0, p1, v4

    goto :goto_1

    .line 561
    :cond_1
    new-array p1, v2, [Ljava/lang/String;

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    aput-object v1, p1, v4

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, "/v1/models"

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    aput-object v0, p1, v3

    .line 563
    :goto_1
    array-length v0, p1

    const-string v1, "\u8fde\u63a5\u5931\u8d25"

    :goto_2
    const-string v3, ")"

    const-string v5, ", "

    if-ge v4, v0, :cond_a

    aget-object v1, p1, v4

    const/4 v6, 0x0

    .line 566
    :try_start_0
    new-instance v7, Ljava/net/URL;

    invoke-direct {v7, v1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v7}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v1

    check-cast v1, Ljava/net/HttpURLConnection;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_1
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    const/16 v6, 0x3a98

    .line 567
    :try_start_1
    invoke-virtual {v1, v6}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    const/16 v6, 0x7530

    .line 568
    invoke-virtual {v1, v6}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 569
    const-string v6, "GET"

    invoke-virtual {v1, v6}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    .line 570
    const-string v6, "Authorization"

    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7}, Ljava/lang/StringBuilder;-><init>()V

    const-string v8, "Bearer "

    invoke-virtual {v7, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v1, v6, v7}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 571
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v6

    .line 572
    div-int/lit8 v7, v6, 0x64

    if-ne v7, v2, :cond_3

    .line 573
    iget-object v6, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v7

    invoke-static {v6, v7}, Lcom/dsh/deepseekchat/MainActivity;->access$1800(Lcom/dsh/deepseekchat/MainActivity;Ljava/io/InputStream;)Ljava/lang/String;

    move-result-object v6

    .line 574
    iget-object v7, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    const-string v9, "window.__models.done("

    invoke-virtual {v8, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, p3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {v6}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v8, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-static {v7, v3}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-eqz v1, :cond_2

    .line 583
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_2
    return-void

    .line 577
    :cond_3
    :try_start_2
    iget-object v7, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v8

    if-nez v8, :cond_4

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v8

    goto :goto_3

    :cond_4
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v8

    :goto_3
    invoke-static {v7, v8}, Lcom/dsh/deepseekchat/MainActivity;->access$1800(Lcom/dsh/deepseekchat/MainActivity;Ljava/io/InputStream;)Ljava/lang/String;

    move-result-object v7

    .line 578
    invoke-static {v6, v7}, Lcom/dsh/deepseekchat/MainActivity;->access$1900(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v7
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    const/16 v8, 0x194

    if-eq v6, v8, :cond_6

    if-eqz v1, :cond_5

    .line 583
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_5
    move-object v1, v7

    goto :goto_7

    :cond_6
    if-eqz v1, :cond_7

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_7
    move-object v1, v7

    goto :goto_5

    :catchall_0
    move-exception p1

    move-object v6, v1

    goto :goto_6

    :catch_0
    move-exception v3

    move-object v6, v1

    goto :goto_4

    :catchall_1
    move-exception p1

    goto :goto_6

    :catch_1
    move-exception v3

    .line 581
    :goto_4
    :try_start_3
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u65e0\u6cd5\u8fde\u63a5\uff08\u7f51\u7edc\u9519\u8bef\uff09\uff1a"

    invoke-virtual {v1, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    if-eqz v6, :cond_8

    .line 583
    invoke-virtual {v6}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_8
    :goto_5
    add-int/lit8 v4, v4, 0x1

    goto/16 :goto_2

    :goto_6
    if-eqz v6, :cond_9

    invoke-virtual {v6}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 584
    :cond_9
    throw p1

    .line 586
    :cond_a
    :goto_7
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance p2, Ljava/lang/StringBuilder;

    const-string v0, "window.__models.fail("

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {p2, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {v1}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p3

    invoke-virtual {p2, p3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void
.end method

.method synthetic lambda$httpPost$7$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .locals 6

    .line 602
    const-string v0, ")"

    const-string v1, ", "

    const/4 v2, 0x0

    .line 604
    :try_start_0
    new-instance v3, Ljava/net/URL;

    invoke-direct {v3, p1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object p1

    check-cast p1, Ljava/net/HttpURLConnection;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_1
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    const/16 v2, 0x3a98

    .line 605
    :try_start_1
    invoke-virtual {p1, v2}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    const v2, 0xafc8

    .line 606
    invoke-virtual {p1, v2}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 607
    const-string v2, "POST"

    invoke-virtual {p1, v2}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    const/4 v2, 0x1

    .line 608
    invoke-virtual {p1, v2}, Ljava/net/HttpURLConnection;->setDoOutput(Z)V

    .line 609
    const-string v2, "Content-Type"

    const-string v3, "application/json"

    invoke-virtual {p1, v2, v3}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 610
    new-instance v2, Lorg/json/JSONObject;

    if-eqz p2, :cond_0

    .line 611
    invoke-virtual {p2}, Ljava/lang/String;->isEmpty()Z

    move-result v3

    if-eqz v3, :cond_1

    :cond_0
    const-string p2, "{}"

    :cond_1
    invoke-direct {v2, p2}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    .line 612
    invoke-virtual {v2}, Lorg/json/JSONObject;->keys()Ljava/util/Iterator;

    move-result-object p2

    :cond_2
    :goto_0
    invoke-interface {p2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_3

    .line 613
    invoke-interface {p2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Ljava/lang/String;

    .line 614
    const-string v4, ""

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 615
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-nez v5, :cond_2

    invoke-virtual {p1, v3, v4}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_0

    :cond_3
    if-nez p3, :cond_4

    const/4 p2, 0x0

    .line 617
    new-array p2, p2, [B

    goto :goto_1

    :cond_4
    const-string p2, "UTF-8"

    invoke-virtual {p3, p2}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object p2

    .line 618
    :goto_1
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getOutputStream()Ljava/io/OutputStream;

    move-result-object p3

    .line 619
    invoke-virtual {p3, p2}, Ljava/io/OutputStream;->write([B)V

    .line 620
    invoke-virtual {p3}, Ljava/io/OutputStream;->flush()V

    .line 621
    invoke-virtual {p3}, Ljava/io/OutputStream;->close()V

    .line 622
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result p2

    .line 623
    iget-object p3, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    div-int/lit8 v2, p2, 0x64

    const/4 v3, 0x2

    if-ne v2, v3, :cond_5

    .line 624
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v2

    goto :goto_2

    .line 625
    :cond_5
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v2

    if-nez v2, :cond_6

    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v2

    goto :goto_2

    :cond_6
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v2

    .line 623
    :goto_2
    invoke-static {p3, v2}, Lcom/dsh/deepseekchat/MainActivity;->access$1800(Lcom/dsh/deepseekchat/MainActivity;Ljava/io/InputStream;)Ljava/lang/String;

    move-result-object p3

    .line 626
    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "window.__http.done("

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, p4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, p2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {p3}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-virtual {v3, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {v2, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-eqz p1, :cond_7

    .line 630
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-void

    :catchall_0
    move-exception p2

    move-object v2, p1

    goto :goto_4

    :catch_0
    move-exception p2

    move-object v2, p1

    goto :goto_3

    :catchall_1
    move-exception p2

    goto :goto_4

    :catch_1
    move-exception p2

    .line 628
    :goto_3
    :try_start_2
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance p3, Ljava/lang/StringBuilder;

    invoke-direct {p3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "window.__http.fail("

    invoke-virtual {p3, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3, p4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {p3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    new-instance p4, Ljava/lang/StringBuilder;

    invoke-direct {p4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "\u65e0\u6cd5\u8fde\u63a5\uff08\u7f51\u7edc\u9519\u8bef\uff09\uff1a"

    invoke-virtual {p4, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p4, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p3, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    if-eqz v2, :cond_7

    .line 630
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_7
    return-void

    :goto_4
    if-eqz v2, :cond_8

    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 631
    :cond_8
    throw p2
.end method

.method synthetic lambda$pickFiles$9$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;)V
    .locals 9

    .line 722
    const-string v0, "image"

    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v1, p1}, Lcom/dsh/deepseekchat/MainActivity;->access$1502(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 724
    :try_start_0
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.intent.action.GET_CONTENT"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 725
    const-string v2, "android.intent.category.OPENABLE"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    .line 726
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_0

    const-string v2, "image/*"

    goto :goto_0

    :cond_0
    const-string v2, "*/*"

    :goto_0
    invoke-virtual {v1, v2}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 727
    const-string v2, "android.intent.extra.ALLOW_MULTIPLE"

    const/4 v3, 0x1

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 728
    invoke-virtual {v1, v3}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 729
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    const/16 v0, 0x3ea

    if-eqz p1, :cond_1

    .line 730
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {p1, v1, v0}, Lcom/dsh/deepseekchat/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V

    goto/16 :goto_5

    .line 736
    :cond_1
    const-string p1, "com.android.fileexplorer"

    const-string v2, "com.android.fileexplorer.activity.FileActivity"

    filled-new-array {p1, v2}, [Ljava/lang/String;

    move-result-object p1

    const-string v2, "com.huawei.hidisk"

    const-string v4, "com.huawei.hidisk.filepicker.FilePickerActivity"

    filled-new-array {v2, v4}, [Ljava/lang/String;

    move-result-object v2

    const-string v4, "com.coloros.filemanager"

    const-string v5, "com.coloros.filemanager.fileselector.FileSelectorActivity"

    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v4

    filled-new-array {p1, v2, v4}, [[Ljava/lang/String;

    move-result-object p1

    const/4 v2, 0x0

    move v4, v2

    :goto_1
    const/4 v5, 0x3

    if-ge v4, v5, :cond_2

    .line 741
    aget-object v5, p1, v4
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_2

    .line 743
    :try_start_1
    new-instance v6, Landroid/content/Intent;

    invoke-direct {v6, v1}, Landroid/content/Intent;-><init>(Landroid/content/Intent;)V

    .line 744
    new-instance v7, Landroid/content/ComponentName;

    aget-object v8, v5, v2

    aget-object v5, v5, v3

    invoke-direct {v7, v8, v5}, Landroid/content/ComponentName;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v6, v7}, Landroid/content/Intent;->setComponent(Landroid/content/ComponentName;)Landroid/content/Intent;

    .line 745
    iget-object v5, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v5, v6, v0}, Lcom/dsh/deepseekchat/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    move p1, v3

    goto :goto_2

    :catchall_0
    add-int/lit8 v4, v4, 0x1

    goto :goto_1

    :cond_2
    move p1, v2

    :goto_2
    if-nez p1, :cond_3

    .line 751
    :try_start_2
    const-string v4, "com.oneplus.filemanager"

    const-string v5, "com.sec.android.app.myfiles"

    filled-new-array {v4, v5}, [Ljava/lang/String;

    move-result-object v4

    :goto_3
    const/4 v5, 0x2

    if-ge v2, v5, :cond_3

    .line 752
    aget-object v5, v4, v2
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_2

    .line 754
    :try_start_3
    new-instance v6, Landroid/content/Intent;

    invoke-direct {v6, v1}, Landroid/content/Intent;-><init>(Landroid/content/Intent;)V

    .line 755
    invoke-virtual {v6, v5}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    .line 756
    iget-object v5, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v5, v6, v0}, Lcom/dsh/deepseekchat/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    goto :goto_4

    :catchall_1
    add-int/lit8 v2, v2, 0x1

    goto :goto_3

    :cond_3
    move v3, p1

    :goto_4
    if-nez v3, :cond_4

    .line 762
    :try_start_4
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {p1, v1, v0}, Lcom/dsh/deepseekchat/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_2

    goto :goto_5

    :catchall_2
    move-exception p1

    .line 765
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "window.__pick && window.__pick.fail("

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u6253\u4e0d\u5f00\u9009\u62e9\u5668\uff1a"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, ")"

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {v0, p1}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    :cond_4
    :goto_5
    return-void
.end method

.method synthetic lambda$printPage$5$com-dsh-deepseekchat-MainActivity$DshBridge()V
    .locals 5

    .line 532
    :try_start_0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    const-string v1, "print"

    invoke-virtual {v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/print/PrintManager;

    .line 533
    const-string v1, "DeepSeek-\u5bf9\u8bdd"
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    .line 535
    :try_start_1
    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v2}, Lcom/dsh/deepseekchat/MainActivity;->access$2000(Lcom/dsh/deepseekchat/MainActivity;)Landroid/webkit/WebView;

    move-result-object v2

    invoke-virtual {v2}, Landroid/webkit/WebView;->getTitle()Ljava/lang/String;

    move-result-object v2

    if-eqz v2, :cond_0

    .line 536
    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v3
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-nez v3, :cond_0

    move-object v1, v2

    .line 538
    :catchall_0
    :cond_0
    :try_start_2
    iget-object v2, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v2}, Lcom/dsh/deepseekchat/MainActivity;->access$2000(Lcom/dsh/deepseekchat/MainActivity;)Landroid/webkit/WebView;

    move-result-object v2

    invoke-virtual {v2, v1}, Landroid/webkit/WebView;->createPrintDocumentAdapter(Ljava/lang/String;)Landroid/print/PrintDocumentAdapter;

    move-result-object v2

    .line 539
    new-instance v3, Landroid/print/PrintAttributes$Builder;

    invoke-direct {v3}, Landroid/print/PrintAttributes$Builder;-><init>()V

    sget-object v4, Landroid/print/PrintAttributes$MediaSize;->ISO_A4:Landroid/print/PrintAttributes$MediaSize;

    .line 540
    invoke-virtual {v3, v4}, Landroid/print/PrintAttributes$Builder;->setMediaSize(Landroid/print/PrintAttributes$MediaSize;)Landroid/print/PrintAttributes$Builder;

    move-result-object v3

    const/4 v4, 0x2

    .line 541
    invoke-virtual {v3, v4}, Landroid/print/PrintAttributes$Builder;->setColorMode(I)Landroid/print/PrintAttributes$Builder;

    move-result-object v3

    .line 542
    invoke-virtual {v3}, Landroid/print/PrintAttributes$Builder;->build()Landroid/print/PrintAttributes;

    move-result-object v3

    .line 543
    invoke-virtual {v0, v1, v2, v3}, Landroid/print/PrintManager;->print(Ljava/lang/String;Landroid/print/PrintDocumentAdapter;Landroid/print/PrintAttributes;)Landroid/print/PrintJob;
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    goto :goto_0

    :catchall_1
    move-exception v0

    .line 545
    iget-object v1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u6253\u5370\u4e0d\u53ef\u7528\uff1a"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    const/4 v2, 0x0

    invoke-static {v1, v0, v2}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object v0

    invoke-virtual {v0}, Landroid/widget/Toast;->show()V

    :goto_0
    return-void
.end method

.method synthetic lambda$saveTextFile$1$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;)V
    .locals 3

    .line 473
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    if-eqz p1, :cond_0

    .line 474
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u5df2\u5bfc\u51fa\u5230 "

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    goto :goto_0

    :cond_0
    const-string p1, "\u5bfc\u51fa\u5931\u8d25\uff1a\u65e0\u6cd5\u5199\u5165\u5b58\u50a8"

    :goto_0
    const/4 v1, 0x1

    .line 473
    invoke-static {v0, p1, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    .line 475
    invoke-virtual {p1}, Landroid/widget/Toast;->show()V

    return-void
.end method

.method synthetic lambda$saveTextFile$2$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/Exception;)V
    .locals 3

    .line 477
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u5bfc\u51fa\u5931\u8d25\uff1a"

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    .line 478
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    const/4 v1, 0x1

    .line 477
    invoke-static {v0, p1, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    .line 478
    invoke-virtual {p1}, Landroid/widget/Toast;->show()V

    return-void
.end method

.method synthetic lambda$saveTextFile$3$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 1

    .line 471
    :try_start_0
    const-string v0, "utf-8"

    invoke-virtual {p1, v0}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object p1

    .line 472
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0, p2, p1, p3}, Lcom/dsh/deepseekchat/MainActivity;->access$2100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;[BLjava/lang/String;)Ljava/lang/String;

    move-result-object p1

    .line 473
    iget-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance p3, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda4;

    invoke-direct {p3, p0, p1}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda4;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;)V

    invoke-virtual {p2, p3}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 477
    iget-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance p3, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda5;

    invoke-direct {p3, p0, p1}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda5;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/Exception;)V

    invoke-virtual {p2, p3}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method synthetic lambda$setChrome$0$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;Z)V
    .locals 2

    .line 439
    :try_start_0
    invoke-static {p1}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result p1

    .line 440
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v0}, Lcom/dsh/deepseekchat/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object v0

    invoke-virtual {v0, p1}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 441
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {v0}, Lcom/dsh/deepseekchat/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object v0

    invoke-virtual {v0, p1}, Landroid/view/Window;->setNavigationBarColor(I)V

    .line 442
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v0, 0x1e

    if-lt p1, v0, :cond_1

    .line 443
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {p1}, Lcom/dsh/deepseekchat/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/Window;->getInsetsController()Landroid/view/WindowInsetsController;

    move-result-object p1

    if-eqz p1, :cond_4

    const/16 v0, 0x18

    if-eqz p2, :cond_0

    const/4 p2, 0x0

    goto :goto_0

    :cond_0
    move p2, v0

    .line 447
    :goto_0
    invoke-interface {p1, p2, v0}, Landroid/view/WindowInsetsController;->setSystemBarsAppearance(II)V

    return-void

    .line 450
    :cond_1
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-virtual {p1}, Lcom/dsh/deepseekchat/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object p1

    .line 452
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt v0, v1, :cond_2

    const/16 v0, 0x2010

    goto :goto_1

    :cond_2
    const/16 v0, 0x2000

    :goto_1
    if-eqz p2, :cond_3

    .line 453
    invoke-virtual {p1}, Landroid/view/View;->getSystemUiVisibility()I

    move-result p2

    not-int v0, v0

    and-int/2addr p2, v0

    goto :goto_2

    .line 454
    :cond_3
    invoke-virtual {p1}, Landroid/view/View;->getSystemUiVisibility()I

    move-result p2

    or-int/2addr p2, v0

    .line 453
    :goto_2
    invoke-virtual {p1, p2}, Landroid/view/View;->setSystemUiVisibility(I)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :catchall_0
    :cond_4
    return-void
.end method

.method synthetic lambda$shareText$4$com-dsh-deepseekchat-MainActivity$DshBridge(Ljava/lang/String;Ljava/lang/String;)V
    .locals 3

    .line 500
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.SEND"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 501
    const-string v1, "text/plain"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 502
    const-string v1, "android.intent.extra.SUBJECT"
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    const-string v2, ""

    if-nez p1, :cond_0

    move-object p1, v2

    :cond_0
    :try_start_1
    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 503
    const-string p1, "android.intent.extra.TEXT"

    if-nez p2, :cond_1

    move-object p2, v2

    :cond_1
    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 504
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    const-string p2, "\u5206\u4eab\u5230"

    invoke-static {v0, p2}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object p2

    invoke-virtual {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 506
    iget-object p2, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "\u5206\u4eab\u5931\u8d25\uff1a"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    const/4 v0, 0x0

    invoke-static {p2, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    invoke-virtual {p1}, Landroid/widget/Toast;->show()V

    return-void
.end method

.method public pickFiles(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 715
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 717
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "window.__pick && window.__pick.fail("

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    const-string v1, "\u5f53\u524d\u9875\u9762\u4e0d\u5141\u8bb8\u8bbf\u95ee\u6587\u4ef6"

    invoke-static {v1}, Lcom/dsh/deepseekchat/MainActivity;->access$1200(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, ")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {p1, v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1300(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void

    .line 720
    :cond_0
    const-string v0, "file"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_1

    goto :goto_0

    :cond_1
    const-string v0, "image"

    .line 721
    :goto_0
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, v0}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda0;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;)V

    invoke-virtual {p1, v1}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public printPage()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 525
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 527
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    const-string v1, "\u5f53\u524d\u9875\u9762\u4e0d\u5141\u8bb8\u6253\u5370"

    invoke-static {v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->access$100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void

    .line 530
    :cond_0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda9;

    invoke-direct {v1, p0}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda9;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;)V

    invoke-virtual {v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public saveDataUrl(Ljava/lang/String;Ljava/lang/String;)V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 514
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 516
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    const-string p2, "\u5f53\u524d\u9875\u9762\u4e0d\u5141\u8bb8\u5bfc\u51fa\u6587\u4ef6"

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void

    .line 519
    :cond_0
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0, p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$1100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public saveTextFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 464
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    invoke-static {v0}, Lcom/dsh/deepseekchat/MainActivity;->access$1000(Lcom/dsh/deepseekchat/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 466
    iget-object p1, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    const-string p2, "\u5f53\u524d\u9875\u9762\u4e0d\u5141\u8bb8\u5bfc\u51fa\u6587\u4ef6"

    invoke-static {p1, p2}, Lcom/dsh/deepseekchat/MainActivity;->access$100(Lcom/dsh/deepseekchat/MainActivity;Ljava/lang/String;)V

    return-void

    .line 469
    :cond_0
    new-instance v0, Ljava/lang/Thread;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda8;

    invoke-direct {v1, p0, p3, p1, p2}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda8;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-direct {v0, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    .line 480
    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method public setChrome(ZLjava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 437
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda6;

    invoke-direct {v1, p0, p2, p1}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda6;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;Z)V

    invoke-virtual {v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public shareText(Ljava/lang/String;Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 498
    iget-object v0, p0, Lcom/dsh/deepseekchat/MainActivity$DshBridge;->this$0:Lcom/dsh/deepseekchat/MainActivity;

    new-instance v1, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda1;

    invoke-direct {v1, p0, p1, p2}, Lcom/dsh/deepseekchat/MainActivity$DshBridge$$ExternalSyntheticLambda1;-><init>(Lcom/dsh/deepseekchat/MainActivity$DshBridge;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lcom/dsh/deepseekchat/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method
