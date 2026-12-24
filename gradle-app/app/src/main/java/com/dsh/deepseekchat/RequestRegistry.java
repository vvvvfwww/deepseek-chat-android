package com.dsh.deepseekchat;

import java.io.InterruptedIOException;
import java.net.HttpURLConnection;
import java.util.concurrent.ConcurrentHashMap;

final class RequestRegistry {
    private final ConcurrentHashMap<String,Task> tasks = new ConcurrentHashMap<>();
    private volatile boolean closed;

    final class Task {
        private final String id;
        private volatile HttpURLConnection connection;
        private volatile Thread worker;

        Task(String id) { this.id = id; }
        boolean active() { return !closed && tasks.get(id) == this; }
        boolean finish() { return tasks.remove(id, this) && !closed; }
        void attach(HttpURLConnection value) throws InterruptedIOException {
            worker = Thread.currentThread();
            connection = value;
            if (!active()) {
                value.disconnect();
                throw new InterruptedIOException("Cancelled");
            }
        }
        void cancel() {
            Thread thread = worker;
            if (thread != null) thread.interrupt();
            HttpURLConnection current = connection;
            if (current != null) new Thread(current::disconnect, "cancel-http").start();
        }
    }

    Task start(String id) {
        Task task = new Task(id);
        Task previous = tasks.put(id, task);
        if (previous != null) previous.cancel();
        if (closed) abort(id);
        return task;
    }
    void abort(String id) {
        Task task = tasks.remove(id);
        if (task != null) task.cancel();
    }
    void close() {
        closed = true;
        for (String id : tasks.keySet()) abort(id);
    }
}
