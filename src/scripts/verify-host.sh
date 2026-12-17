#!/usr/bin/env bash
# Testes portaveis offline: nao substituem Wokwi/ESP32/PlatformIO.
set -euo pipefail
cd "$(dirname "$0")/../.."
: "${CXX:=g++}"
: "${CC:=gcc}"
mkdir -p build
"$CC" -std=c11 -O2 -Wall -Wextra -Werror -Isrc/firmware/include src/firmware/tests/model_tests.c -lm -o build/model_tests_host
./build/model_tests_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include src/firmware/tests/screen_controller_tests.cpp -o build/screen_tests_host
./build/screen_tests_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_persistence_tests.cpp -o build/firmware_persistence_host
./build/firmware_persistence_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_seal_isr_tests.cpp -o build/firmware_seal_isr_host
./build/firmware_seal_isr_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_seal_ring_tests.cpp -o build/firmware_seal_ring_host
./build/firmware_seal_ring_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_interface_tests.cpp -o build/firmware_interface_host
./build/firmware_interface_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_buttons_tests.cpp -o build/firmware_buttons_host
./build/firmware_buttons_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_dashboard_cmd_tests.cpp -o build/firmware_dashboard_cmd_host
./build/firmware_dashboard_cmd_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/tests/mqtt_stubs -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_mqtt_response_tests.cpp -o build/firmware_mqtt_response_host
./build/firmware_mqtt_response_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/tests/mqtt_stubs -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_battery_contract_tests.cpp -o build/firmware_battery_contract_host
./build/firmware_battery_contract_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include src/firmware/tests/battery_real_rules_tests.cpp -o build/battery_real_rules_host
./build/battery_real_rules_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/tests/mqtt_stubs -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_battery_real_tests.cpp -o build/firmware_battery_real_host
./build/firmware_battery_real_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_economy_compile_tests.cpp -o build/firmware_economy_compile_host
./build/firmware_economy_compile_host
"$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -Isrc/firmware/tests/mqtt_stubs -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_battery_disabled_tests.cpp -o build/firmware_battery_disabled_host
./build/firmware_battery_disabled_host
# Issue #113: exercitar entrada serial VINCULAR por loop/readCommands em demo e weekly.
for mode in 1 0; do
  "$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -DDEMO_MODE="$mode" \
    -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_link_command_tests.cpp \
    -o "build/firmware_link_command_${mode}_host"
  "./build/firmware_link_command_${mode}_host"
done
# CT102: os dois perfis da bancada, com GPIOs e cliente MQTT dublados.
for source in 0 1; do
  "$CXX" -std=c++17 -O2 -Wall -Wextra -Werror -DBATTERY_SOURCE_REAL_DIVIDER="$source" \
    -Isrc/firmware/tests/mqtt_stubs -Isrc/firmware/include -Isrc/firmware/tests/firmware_stubs src/firmware/tests/firmware_artefato12_tests.cpp \
    -o "build/firmware_artefato12_${source}_host"
  "./build/firmware_artefato12_${source}_host"
done
python3 -m unittest discover -s src/firmware/tests/audit -p "test_*.py" -v
python3 -m py_compile src/scripts/export-wokwi.py src/scripts/audit-docs.py src/scripts/sprint1_evidence.py src/scripts/validate-project.py
python3 src/scripts/export-wokwi.py
printf '%s\n' 'PASS: testes HOST e exportacao Wokwi; nenhuma alegacao de simulacao remota.'
