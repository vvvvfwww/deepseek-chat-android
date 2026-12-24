package com.dsh.deepseekchat;

import java.io.InterruptedIOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

public class RequestRegistryCheck {
    static class Connection extends HttpURLConnection {
        final CountDownLatch closed = new CountDownLatch(1);
        Connection() throws Exception { super(new URL("https://example.invalid")); }
        public void connect() {}
        public boolean usingProxy() { return false; }
        public void disconnect() { closed.countDown(); }
    }
    public static void main(String[] args) throws Exception {
        RequestRegistry registry = new RequestRegistry();
        RequestRegistry.Task early = registry.start("stream:1");
        registry.abort("stream:1");
        try {
            early.attach(new Connection());
            throw new AssertionError("Cancelled request started");
        } catch (InterruptedIOException expected) {}
        RequestRegistry.Task stream = registry.start("stream:1");
        RequestRegistry.Task search = registry.start("http:1");
        Connection connection = new Connection();
        Thread worker = new Thread(() -> {
            try { stream.attach(connection); }
            catch (Exception err) { throw new AssertionError(err); }
        });
        worker.start();
        worker.join();
        registry.abort("stream:1");
        if (!connection.closed.await(2, TimeUnit.SECONDS) || stream.finish()) throw new AssertionError("Cancel failed");
        if (!search.finish() || search.finish()) throw new AssertionError("Wrong terminal event");
        RequestRegistry.Task pending = registry.start("stream:2");
        registry.close();
        if (pending.active() || registry.start("stream:3").active()) throw new AssertionError("Destroy failed");
        System.out.println("PASS request cancellation, isolation, completion and shutdown");
    }
}
