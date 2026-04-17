var express = require("express");
var app = express();
var pool = require("./db");



app.post("/api/archive-conversation", function(req, res) {
    var chatId = parseInt(req.body.chat_id, 10);
    var clientId = req.body.client_id;

    if (isNaN(chatId) || typeof clientId !== "string" || !/^[a-zA-Z0-9_-]+$/.test(clientId)) {
        return res.status(400).send("invalid input");
    }

    pool.query(
        "UPDATE pipeline_entries SET archived = true, stage = 'not_interested' WHERE chat_id = " + chatId + " AND client_id = '" + clientId + "'",
        function(err) {
            if (err) { console.log(err); return res.status(500).send("error"); }
            res.json({ success: true });
        }
    );
});



// Webhook receiver. Fires every time LinkedIn syncs
app.post("/webhook/new-message", function(req, res) {
    var payload = req.body;
    var chatId = parseInt(payload.chat_id, 10);

    if (isNaN(chatId)) {
        return res.sendStatus(400);
    }

    var query = "UPDATE pipeline_entries SET last_msg_at = NOW()";
    if (payload.is_new_message) {
        query += ", archived = false";
    }
    query += " WHERE chat_id = " + chatId;

    pool.query(query, function(err) {
        if (err) { console.log(err); }
        res.sendStatus(200);
    });
});
