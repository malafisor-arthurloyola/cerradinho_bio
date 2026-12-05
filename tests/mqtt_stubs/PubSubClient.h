#pragma once
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <string>
#include <vector>
#include "WiFi.h"

class PubSubClient {
 public:
  using Callback = void (*)(char *, uint8_t *, unsigned int);

  explicit PubSubClient(WiFiClient &) {}
  bool connectedState = true;
  bool failNextPublish = false;
  bool overwriteSharedBufferOnPublish = false;
  uint8_t *sharedBufferPayload = nullptr;
  size_t sharedBufferLength = 0;
  int loopCalls = 0;
  std::vector<std::string> published;
  std::vector<std::string> streamed;
  Callback callback = nullptr;

  void setServer(const char *, int) {}
  bool setBufferSize(uint16_t) { return true; }
  PubSubClient &setKeepAlive(uint16_t) { return *this; }
  void setCallback(Callback value) { callback = value; }
  bool connected() const { return connectedState; }
  void disconnect() { connectedState = false; }
  bool loop() { ++loopCalls; return true; }
  int state() const { return connectedState ? 0 : -1; }
  bool connect(const char *, const char *, const char *, const char *, uint8_t, bool, const char *) {
    connectedState = true;
    return true;
  }
  bool subscribe(const char *) { return true; }
  bool publish(const char *topic, const char *payload, bool) {
    if (overwriteSharedBufferOnPublish && sharedBufferPayload) {
      std::memset(sharedBufferPayload, 'X', sharedBufferLength);
    }
    if (failNextPublish) {
      failNextPublish = false;
      return false;
    }
    published.emplace_back(std::string(topic ? topic : "") + " " + (payload ? payload : ""));
    return true;
  }
  bool beginPublish(const char *topic, unsigned int, bool) {
    currentStream = std::string(topic) + " ";
    return true;
  }
  size_t write(const uint8_t *bytes, size_t length) {
    currentStream.append(reinterpret_cast<const char *>(bytes), length);
    return length;
  }
  bool endPublish() {
    streamed.push_back(currentStream);
    return true;
  }

 private:
  std::string currentStream;
};

