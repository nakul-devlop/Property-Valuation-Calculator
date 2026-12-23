
$(document).ready(function () {




    const units = {
        "Square Meter": 10000,
        "Square Yard": 11959.9005,
        "Square Feet": 107639.1042,
        "Acre": 2.4711,
        "Hectare": 1
    };




    function getUnitOptions() {

        let options = "";

        $.each(units, function (unitName) {

            options += `
                <option value="${unitName}">
                    ${unitName}
                </option>
            `;

        });

        return options;
    }


    $(".unit-select, .construction-unit-select")
        .html(getUnitOptions());




    function convertToSqFt(area, unitName) {

        if (!unitName || !units[unitName]) {
            return 0;
        }

        let squareFeetValue = units["Square Feet"];

        let selectedUnitValue = units[unitName];

        let conversionFactor =
            squareFeetValue / selectedUnitValue;

        return area * conversionFactor;
    }




    function convertRateToSqFt(rate, unitName) {

        if (!unitName || !units[unitName]) {
            return 0;
        }

        let selectedUnitValue = units[unitName];

        let squareFeetValue = units["Square Feet"];

        return rate * selectedUnitValue / squareFeetValue;
    }




    function formatNumber(value) {

        return value.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }


    function formatRate(value) {

        return value.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 6
        });
    }





    let areas = {
        docGross: 0,
        docNet: 0,
        visitNet: 0
    };


    function calculateDocumentGross() {

        let area = parseFloat($("#docGross").val()) || 0;

        let unit = $("#docGrossUnit").val();

        areas.docGross = convertToSqFt(area, unit);

        $("#docGrossResult").text(
            formatNumber(areas.docGross)
        );
    }


    function calculateDocumentNet() {

        let area = parseFloat($("#docNet").val()) || 0;

        let unit = $("#docNetUnit").val();

        areas.docNet = convertToSqFt(area, unit);

        $("#docNetResult").text(
            formatNumber(areas.docNet)
        );
    }


    function calculateVisitNet() {

        let area = parseFloat($("#visitNet").val()) || 0;

        let unit = $("#visitNetUnit").val();

        areas.visitNet = convertToSqFt(area, unit);

        $("#visitNetResult").text(
            formatNumber(areas.visitNet)
        );
    }


    function calculateEnquiryRate() {

        let enquiryRate =
            parseFloat($("#enquiryRateInput").val()) || 0;

        let unit = $("#enquiryRateUnit").val();

        let convertedRate =
            convertRateToSqFt(enquiryRate, unit);

        $("#convertedEnquiryRate").text(
            formatRate(convertedRate)
        );


        $("#rate").val(
            convertedRate > 0 ? convertedRate : ""
        );

        calculateFinalValuation();
    }


    function calculateFinalValuation() {

        let selectedArea = $("#selectedArea").val();

        let rate = parseFloat($("#rate").val()) || 0;

        let area = selectedArea
            ? areas[selectedArea] || 0
            : 0;

        let finalAmount = area * rate;

        $("#selectedAreaResult").text(
            formatNumber(area)
        );

        $("#displayRate").text(
            formatNumber(rate)
        );

        $("#finalValuation").text(
            formatNumber(finalAmount)
        );

        calculateResidentialTotal();
    }


    function calculateAllAreas() {

        calculateDocumentGross();

        calculateDocumentNet();

        calculateVisitNet();

        calculateFinalValuation();
    }





    $("#propertyType").on("change", function () {

        let propertyType = $(this).val();

        if (propertyType === "residential") {

            $("#residentialSection").show();

        } else {

            $("#residentialSection").hide();

        }

        calculateResidentialTotal();
    });




    function getAreaMultiplier(areaType) {


        if (areaType === "carpet") {
            return 1;
        }


        if (areaType === "builtup") {

            let value = parseFloat($("#builtupMultiplier").val());

            return Number.isFinite(value) && value > 0 ? value : 1.2;
        }


        if (areaType === "superbuiltup") {

            let value = parseFloat($("#superbuiltupMultiplier").val());

            return Number.isFinite(value) && value > 0 ? value : 1.5;
        }

        return 1;
    }


    function calculateAreaBreakdown(area, areaType) {

        let selectedMultiplier = getAreaMultiplier(areaType);

        if (selectedMultiplier <= 0) {

            return {
                carpet: 0,
                builtup: 0,
                superbuiltup: 0
            };
        }


        let ca = area / selectedMultiplier;

        return {

            carpet: ca,

            builtup: ca * getAreaMultiplier("builtup"),

            superbuiltup: ca * getAreaMultiplier("superbuiltup")

        };
    }




    let constructionDocumentArea = 0;


    let documentAreas = {

        docCA: 0,

        docBUA: 0,

        docSBUA: 0

    };


    function calculateConstructionDocumentArea() {

        let area = parseFloat($("#constructionDocArea").val()) || 0;

        let unit = $("#constructionDocUnit").val();

        let areaType = $("#constructionDocType").val();


        let convertedArea = convertToSqFt(area, unit);


        let result = calculateAreaBreakdown(convertedArea, areaType);


        documentAreas.docCA = result.carpet;

        documentAreas.docBUA = result.builtup;

        documentAreas.docSBUA = result.superbuiltup;


        $("#docCAResult").text(
            formatNumber(result.carpet)
        );


        $("#docBUAResult").text(
            formatNumber(result.builtup)
        );


        $("#docSBUAResult").text(
            formatNumber(result.superbuiltup)
        );


        constructionDocumentArea = result[areaType] || 0;

        $("#constructionDocResult").text(
            formatNumber(constructionDocumentArea)
        );


        calculateConstructionValuation();
    }




    let constructionVisitedArea = 0;


    let visitedAreas = {

        visitCA: 0,

        visitBUA: 0,

        visitSBUA: 0

    };


    function calculateConstructionVisitedArea() {

        let area = parseFloat($("#constructionVisitArea").val()) || 0;

        let areaType = $("#constructionVisitType").val();


        let result = calculateAreaBreakdown(area, areaType);


        visitedAreas.visitCA = result.carpet;

        visitedAreas.visitBUA = result.builtup;

        visitedAreas.visitSBUA = result.superbuiltup;


        $("#visitCAResult").text(
            formatNumber(result.carpet)
        );


        $("#visitBUAResult").text(
            formatNumber(result.builtup)
        );


        $("#visitSBUAResult").text(
            formatNumber(result.superbuiltup)
        );


        constructionVisitedArea = result[areaType] || 0;

        $("#constructionVisitResult").text(
            formatNumber(constructionVisitedArea)
        );


        calculateConstructionValuation();
    }




    function calculateConstructionValuation() {

        let selectedArea = $("#constructionSelectedArea").val();

        let rate = parseFloat($("#constructionRate").val()) || 0;

        let area = 0;


        if (documentAreas[selectedArea] !== undefined) {

            area = documentAreas[selectedArea];

        }


        else if (visitedAreas[selectedArea] !== undefined) {

            area = visitedAreas[selectedArea];

        }


        let amount = area * rate;


        $("#constructionSelectedResult").text(
            formatNumber(area)
        );

        $("#constructionDisplayRate").text(
            formatNumber(rate)
        );

        $("#constructionValuation").text(
            formatNumber(amount)
        );


        calculateResidentialTotal();
    }




    function calculateResidentialTotal() {


        let landValue =
            parseFloat(
                ($("#finalValuation").text() || "0")
                    .replace(/,/g, "")
            ) || 0;


        let constructionValue =
            parseFloat(
                ($("#constructionValuation").text() || "0")
                    .replace(/,/g, "")
            ) || 0;


        let amenities =
            parseFloat($("#amenitiesAmount").val()) || 0;


        $("#residentialLandValue").text(
            formatNumber(landValue)
        );

        $("#residentialConstructionValue").text(
            formatNumber(constructionValue)
        );

        $("#residentialAmenitiesValue").text(
            formatNumber(amenities)
        );


        let total =
            landValue + constructionValue + amenities;

        $("#totalResidentialValuation").text(
            formatNumber(total)
        );
    }





    $("input[type='number']").on("input", function () {

        let value = $(this).val();

        if (value !== "" && Number(value) < 0) {

            $(this).val("");

            $(this).trigger("change");
        }
    });





    $("#docGross, #docGrossUnit, #docNet, #docNetUnit, #visitNet, #visitNetUnit")
        .on("input change", function () {

            calculateAllAreas();
        });


    $("#enquiryRateInput, #enquiryRateUnit")
        .on("input change", function () {

            calculateEnquiryRate();
        });


    $("#rate").on("input change", function () {

        calculateFinalValuation();
    });


    $("#selectedArea").on("change", function () {

        calculateFinalValuation();
    });





    $("#constructionDocArea, #constructionDocUnit, #constructionDocType")
        .on("input change", function () {

            calculateConstructionDocumentArea();
        });


    $("#constructionVisitArea, #constructionVisitType")
        .on("input change", function () {

            calculateConstructionVisitedArea();
        });



    $("#builtupMultiplier, #superbuiltupMultiplier")
        .on("input change", function () {

            calculateConstructionDocumentArea();

            calculateConstructionVisitedArea();
        });


    $("#constructionRate, #constructionSelectedArea")
        .on("input change", function () {

            calculateConstructionValuation();
        });


    $("#amenitiesAmount").on("input change", function () {

        calculateResidentialTotal();
    });




    calculateAllAreas();

    calculateEnquiryRate();

    calculateConstructionDocumentArea();

    calculateConstructionVisitedArea();

    calculateConstructionValuation();

    calculateResidentialTotal();


    $("#residentialSection").hide();

});
