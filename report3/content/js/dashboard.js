/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 69.795, "KoPercent": 30.205};
    var dataset = [
        {
            "label" : "KO",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "OK",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.649515, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.7991, 500, 1500, "HTTP Request Get character by id"], "isController": false}, {"data": [0.6975, 500, 1500, "HTTP Request Get characters"], "isController": false}, {"data": [0.857325, 500, 1500, "HTTP Request Create a character"], "isController": false}, {"data": [0.0, 500, 1500, "HTTP Request Delete a character"], "isController": false}, {"data": [0.89365, 500, 1500, "HTTP Request Change a character"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 100000, 30205, 30.205, 3498.7861900000216, 0, 167556, 42.0, 149.0, 16039.95, 119864.09000000014, 588.8033161402765, 59732.15324498707, 106.92614745806247], "isController": false}, "titles": ["Label", "#Samples", "KO", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions\/s", "Received", "Sent"], "items": [{"data": ["HTTP Request Get character by id", 20000, 2785, 13.925, 3743.1144999999933, 0, 96983, 39.0, 15011.0, 16026.850000000002, 41805.77000000003, 117.88768839926202, 64.87044050945165, 24.872489038286975], "isController": false}, {"data": ["HTTP Request Get characters", 20000, 3981, 19.905, 8204.151800000041, 11, 167556, 111.0, 18726.0, 29292.050000000014, 119864.09000000014, 117.76274340087026, 59521.372684398055, 14.645711936505274], "isController": false}, {"data": ["HTTP Request Create a character", 20000, 2030, 10.15, 2409.1901500000035, 0, 102661, 37.0, 15002.0, 15020.0, 23951.81000000003, 117.95234725171031, 56.572790881546354, 22.976172704352443], "isController": false}, {"data": ["HTTP Request Delete a character", 20000, 20000, 100.0, 1375.591399999995, 0, 96495, 34.0, 238.0, 15002.0, 21520.890000000018, 118.04354626421687, 42.14965574628606, 20.278728479185972], "isController": false}, {"data": ["HTTP Request Change a character", 20000, 1409, 7.045, 1761.8831000000025, 0, 72279, 36.0, 12220.900000000001, 15003.0, 21261.0, 118.0101134667241, 48.60464910983496, 24.31744171959912], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException\/Non HTTP response message: Connection reset", 8051, 26.65452739612647, 8.051], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.conn.HttpHostConnectException\/Non HTTP response message: Connect to localhost:3001 [localhost\\\/127.0.0.1, localhost\\\/0:0:0:0:0:0:0:1] failed: Connection refused: connect", 47, 0.15560337692435028, 0.047], "isController": false}, {"data": ["404\/Not Found", 19121, 63.304088727031946, 19.121], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException\/Non HTTP response message: localhost:3001 failed to respond", 2986, 9.885780499917232, 2.986], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 100000, 30205, "404\/Not Found", 19121, "Non HTTP response code: java.net.SocketException\/Non HTTP response message: Connection reset", 8051, "Non HTTP response code: org.apache.http.NoHttpResponseException\/Non HTTP response message: localhost:3001 failed to respond", 2986, "Non HTTP response code: org.apache.http.conn.HttpHostConnectException\/Non HTTP response message: Connect to localhost:3001 [localhost\\\/127.0.0.1, localhost\\\/0:0:0:0:0:0:0:1] failed: Connection refused: connect", 47, null, null], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["HTTP Request Get character by id", 20000, 2785, "Non HTTP response code: java.net.SocketException\/Non HTTP response message: Connection reset", 2155, "Non HTTP response code: org.apache.http.NoHttpResponseException\/Non HTTP response message: localhost:3001 failed to respond", 591, "Non HTTP response code: org.apache.http.conn.HttpHostConnectException\/Non HTTP response message: Connect to localhost:3001 [localhost\\\/127.0.0.1, localhost\\\/0:0:0:0:0:0:0:1] failed: Connection refused: connect", 39, null, null, null, null], "isController": false}, {"data": ["HTTP Request Get characters", 20000, 3981, "Non HTTP response code: java.net.SocketException\/Non HTTP response message: Connection reset", 2818, "Non HTTP response code: org.apache.http.NoHttpResponseException\/Non HTTP response message: localhost:3001 failed to respond", 1163, null, null, null, null, null, null], "isController": false}, {"data": ["HTTP Request Create a character", 20000, 2030, "Non HTTP response code: java.net.SocketException\/Non HTTP response message: Connection reset", 1428, "Non HTTP response code: org.apache.http.NoHttpResponseException\/Non HTTP response message: localhost:3001 failed to respond", 594, "Non HTTP response code: org.apache.http.conn.HttpHostConnectException\/Non HTTP response message: Connect to localhost:3001 [localhost\\\/127.0.0.1, localhost\\\/0:0:0:0:0:0:0:1] failed: Connection refused: connect", 8, null, null, null, null], "isController": false}, {"data": ["HTTP Request Delete a character", 20000, 20000, "404\/Not Found", 19121, "Non HTTP response code: java.net.SocketException\/Non HTTP response message: Connection reset", 629, "Non HTTP response code: org.apache.http.NoHttpResponseException\/Non HTTP response message: localhost:3001 failed to respond", 250, null, null, null, null], "isController": false}, {"data": ["HTTP Request Change a character", 20000, 1409, "Non HTTP response code: java.net.SocketException\/Non HTTP response message: Connection reset", 1021, "Non HTTP response code: org.apache.http.NoHttpResponseException\/Non HTTP response message: localhost:3001 failed to respond", 388, null, null, null, null, null, null], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
