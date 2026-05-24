package com.credsense.app.sms

import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.lang.Exception

class CredSenseSmsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("CredSenseSmsModule")

    AsyncFunction("getMessages") { options: Map<String, Any?> ->
      return@AsyncFunction withContext(Dispatchers.IO) {
        val limit = (options["limit"] as? Number)?.toInt() ?: 50
        val offset = (options["offset"] as? Number)?.toInt() ?: 0
        val filters = options["filters"] as? Map<*, *>

        val messagesList = mutableListOf<Map<String, Any>>()
        var hasMore = false

        val context = appContext.reactContext ?: throw Exception("React context is not available")
        val contentResolver = context.contentResolver

        val uri = Uri.parse("content://sms/inbox")
        val projection = arrayOf("_id", "address", "body", "date", "read")

        val selectionParts = mutableListOf<String>()
        val selectionArgs = mutableListOf<String>()

        if (filters != null) {
          val sender = filters["sender"] as? String
          if (!sender.isNullOrEmpty()) {
            selectionParts.add("address LIKE ?")
            selectionArgs.add("%$sender%")
          }

          val textContains = filters["textContains"] as? String
          if (!textContains.isNullOrEmpty()) {
            selectionParts.add("body LIKE ?")
            selectionArgs.add("%$textContains%")
          }

          val sinceTimestamp = (filters["sinceTimestamp"] as? Number)?.toLong()
          if (sinceTimestamp != null && sinceTimestamp > 0) {
            selectionParts.add("date > ?")
            selectionArgs.add(sinceTimestamp.toString())
          }
        }

        val selection = if (selectionParts.isEmpty()) null else selectionParts.joinToString(" AND ")
        val args = if (selectionArgs.isEmpty()) null else selectionArgs.toTypedArray()

        // Fetch limit + 1 items to check hasMore flag
        val sortOrder = "date DESC LIMIT ${limit + 1} OFFSET $offset"

        try {
          val cursor = contentResolver.query(uri, projection, selection, args, sortOrder)
          cursor?.use { c ->
            val idIndex = c.getColumnIndexOrThrow("_id")
            val addressIndex = c.getColumnIndexOrThrow("address")
            val bodyIndex = c.getColumnIndexOrThrow("body")
            val dateIndex = c.getColumnIndexOrThrow("date")
            val readIndex = c.getColumnIndexOrThrow("read")

            var count = 0
            while (c.moveToNext()) {
              if (count < limit) {
                val msgMap = mapOf(
                  "id" to (c.getString(idIndex) ?: ""),
                  "address" to (c.getString(addressIndex) ?: ""),
                  "body" to (c.getString(bodyIndex) ?: ""),
                  "date" to c.getLong(dateIndex),
                  "read" to (c.getInt(readIndex) == 1)
                )
                messagesList.add(msgMap)
                count++
              } else {
                hasMore = true
              }
            }
          }
        } catch (e: Exception) {
          android.util.Log.e("CredSenseSmsModule", "Error querying SMS database", e)
          throw e
        }

        val nextOffset = offset + messagesList.size

        mapOf(
          "messages" to messagesList,
          "hasMore" to hasMore,
          "nextOffset" to nextOffset
        )
      }
    }
  }
}
