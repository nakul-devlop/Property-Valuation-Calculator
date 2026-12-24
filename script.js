$(document).ready(function () {

    // =========================================
    // 1. UNIT CONVERSION
    // =========================================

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
            options += `<option value="${unitName}">${unitName}</option>`;
        });

        return options;
    }

    $(".unit-select").html(getUnitOptions());

    function convertToSqFt(area, unitName) {
        if (!unitName || !units[unitName]) return 0;

        return area * (units["Square Feet"] / units[unitName]);
    }

    function convertRateToSqFt(rate, unitName) {
        if (!unitName || !units[unitName]) return 0;

        return rate * (units[unitName] / units["Square Feet"]);
    }

    function formatNumber(value) {
        return value.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }


    // =========================================
    // 2. LAND CALCULATOR
    // =========================================

    let landAreas = {
        docGross: 0,
        docNet: 0,
        visitNet: 0
    };

    function calculateDocumentGross() {
        let area = parseFloat($("#docGross").val()) || 0;
        let unit = $("#docGrossUnit").val();

        landAreas.docGross = convertToSqFt(area, unit);

        $("#docGrossResult").text(formatNumber(landAreas.docGross));

        calculateLandValuation();
    }

    function calculateDocumentNet() {
        let area = parseFloat($("#docNet").val()) || 0;
        let unit = $("#docNetUnit").val();

        landAreas.docNet = convertToSqFt(area, unit);

        $("#docNetResult").text(formatNumber(landAreas.docNet));

        calculateLandValuation();
    }

    function calculateVisitNet() {
        let area = parseFloat($("#visitNet").val()) || 0;
        let unit = $("#visitNetUnit").val();

        landAreas.visitNet = convertToSqFt(area, unit);

        $("#visitNetResult").text(formatNumber(landAreas.visitNet));

        calculateLandValuation();
    }

    function calculateEnquiryRate() {
        let rate = parseFloat($("#enquiryRateInput").val()) || 0;
        let unit = $("#enquiryRateUnit").val();

        let convertedRate = convertRateToSqFt(rate, unit);

        $("#convertedEnquiryRate").text(formatNumber(convertedRate));

        $("#rate").val(convertedRate > 0 ? convertedRate : "");

        calculateLandValuation();
    }

    function calculateLandValuation() {
        let selectedArea = $("#selectedArea").val();
        let rate = parseFloat($("#rate").val()) || 0;

        let area = selectedArea ? landAreas[selectedArea] || 0 : 0;

        let amount = area * rate;

        $("#selectedAreaResult").text(formatNumber(area));
        $("#displayRate").text(formatNumber(rate));
        $("#finalValuation").text(formatNumber(amount));
    }


    // =========================================
    // 3. PROPERTY TYPE
    // =========================================

    $("#propertyType").on("change", function () {

        let propertyType = $(this).val();

        $("#landCalculatorSection").hide();
        $("#residentialSection").hide();
        $("#officeSection").hide();

        if (propertyType === "land") {
            $("#landCalculatorSection").show();
        }
        else if (propertyType === "residential") {
            $("#residentialSection").show();
        }
        else if (propertyType === "office") {
            $("#officeSection").show();
        }

    });


    // =========================================
    // 4. RESIDENTIAL MULTIPLIERS
    // =========================================

    function getMultiplier(areaType) {

        if (areaType === "carpet") {
            return 1;
        }

        if (areaType === "builtup") {
            return parseFloat($("#builtupMultiplier").val()) || 1.2;
        }

        if (areaType === "superbuiltup") {
            return parseFloat($("#superbuiltupMultiplier").val()) || 1.5;
        }

        return 1;
    }


    // =========================================
    // 5. RESIDENTIAL AREA BREAKDOWN
    // =========================================

    function calculateAreaBreakdown(area, areaType) {

        let enteredMultiplier = getMultiplier(areaType);

        let ca = enteredMultiplier > 0
            ? area / enteredMultiplier
            : 0;

        let bua = ca * getMultiplier("builtup");

        let sbua = ca * getMultiplier("superbuiltup");

        return {
            ca: ca,
            bua: bua,
            sbua: sbua
        };
    }


    // =========================================
    // 6. RESIDENTIAL DOCUMENTED AREA
    // =========================================

    let documentAreas = {
        docCA: 0,
        docBUA: 0,
        docSBUA: 0
    };

    function calculateDocumentedArea() {

        let enteredArea =
            parseFloat($("#constructionDocArea").val()) || 0;

        let unit = $("#constructionDocUnit").val();

        let areaType = $("#constructionDocType").val();

        let areaInSqFt = convertToSqFt(enteredArea, unit);

        let result = calculateAreaBreakdown(areaInSqFt, areaType);

        documentAreas.docCA = result.ca;
        documentAreas.docBUA = result.bua;
        documentAreas.docSBUA = result.sbua;

        $("#docCAResult").text(formatNumber(result.ca));
        $("#docBUAResult").text(formatNumber(result.bua));
        $("#docSBUAResult").text(formatNumber(result.sbua));

        calculateConstructionCost();
        calculateInquiry();
    }


    // =========================================
    // 7. RESIDENTIAL VISITED AREA
    // =========================================

    let visitedAreas = {
        visitCA: 0,
        visitBUA: 0,
        visitSBUA: 0
    };

    function calculateVisitedArea() {

        let enteredArea =
            parseFloat($("#constructionVisitArea").val()) || 0;

        let areaType = $("#constructionVisitType").val();

        let result = calculateAreaBreakdown(enteredArea, areaType);

        visitedAreas.visitCA = result.ca;
        visitedAreas.visitBUA = result.bua;
        visitedAreas.visitSBUA = result.sbua;

        $("#visitCAResult").text(formatNumber(result.ca));
        $("#visitBUAResult").text(formatNumber(result.bua));
        $("#visitSBUAResult").text(formatNumber(result.sbua));

        calculateConstructionCost();
        calculateInquiry();
    }


    // =========================================
    // 8. GET SELECTED RESIDENTIAL AREA
    // =========================================

    function getSelectedResidentialArea(selectedArea) {

        if (documentAreas[selectedArea] !== undefined) {
            return documentAreas[selectedArea];
        }

        if (visitedAreas[selectedArea] !== undefined) {
            return visitedAreas[selectedArea];
        }

        return 0;
    }


    // =========================================
    // 9. RESIDENTIAL CONSTRUCTION COST
    // =========================================

    function calculateConstructionCost() {

        let selectedArea = $("#constructionSelectedArea").val();

        let rate = parseFloat($("#constructionRate").val()) || 0;

        let area = getSelectedResidentialArea(selectedArea);

        let constructionCost = area * rate;

        $("#constructionSelectedResult").text(formatNumber(area));

        $("#constructionDisplayRate").text(formatNumber(rate));

        $("#constructionValuation").text(formatNumber(constructionCost));

        calculateInquiry();
    }


    // =========================================
    // 10. RESIDENTIAL INQUIRY OPTION 1
    // =========================================

    function calculateInquiryOption1() {

        let constructionValue =
            parseFloat($("#constructionValuation").text().replace(/,/g, "")) || 0;

        let unitValue =
            parseFloat($("#unitValue").val()) || 0;

        // Land Rate Amount = Unit Value - Construction Valuation

        let landAmount = unitValue - constructionValue;

        $("#inquiryConstructionValue").text(formatNumber(constructionValue));

        $("#inquiryUnitValue").text(formatNumber(unitValue));

        $("#inquiryLandAmount").text(formatNumber(landAmount));

        return landAmount;
    }


    // =========================================
    // 11. RESIDENTIAL INQUIRY OPTION 2
    // =========================================

    function calculateInquiryOption2() {

        let landRate =
            parseFloat($("#residentialLandRate").val()) || 0;

        let selectedArea =
            $("#residentialSelectedArea").val();

        let area = getSelectedResidentialArea(selectedArea);

        // Land Value = Selected Area * Land Rate

        let landValue = area * landRate;

        $("#inquirySelectedArea").text(formatNumber(area));

        $("#inquiryLandRate").text(formatNumber(landRate));

        $("#inquiryLandValue").text(formatNumber(landValue));

        return landValue;
    }


    // =========================================
    // 12. CALCULATE RESIDENTIAL INQUIRY
    // =========================================

    function calculateInquiry() {

        let option1Value = calculateInquiryOption1();

        let option2Value = calculateInquiryOption2();

        let selectedOption = $("#inquiryOption").val();

        let selectedValue = 0;

        if (selectedOption === "option1") {
            selectedValue = option1Value;
        }
        else if (selectedOption === "option2") {
            selectedValue = option2Value;
        }

        $("#selectedInquiryValue").text(formatNumber(selectedValue));

        calculateFinalResidentialValuation();
    }


    // =========================================
    // 13. RESIDENTIAL INQUIRY DROPDOWN
    // =========================================

    $("#inquiryOption").on("change", function () {

        let selectedOption = $(this).val();

        $("#inquiryOption1").hide();
        $("#inquiryOption2").hide();

        if (selectedOption === "option1") {
            $("#inquiryOption1").show();
        }
        else if (selectedOption === "option2") {
            $("#inquiryOption2").show();
        }

        calculateInquiry();
    });


    // =========================================
    // 14. FINAL RESIDENTIAL VALUATION
    // =========================================

    function calculateFinalResidentialValuation() {

        let constructionCost =
            parseFloat($("#constructionValuation").text().replace(/,/g, "")) || 0;

        let inquiryValue =
            parseFloat($("#selectedInquiryValue").text().replace(/,/g, "")) || 0;

        let amenities =
            parseFloat($("#amenitiesAmount").val()) || 0;

        // Final = Construction + Inquiry Value + Amenities

        let total = constructionCost + inquiryValue + amenities;

        $("#finalConstructionValue").text(formatNumber(constructionCost));

        $("#finalInquiryValue").text(formatNumber(inquiryValue));

        $("#finalAmenitiesValue").text(formatNumber(amenities));

        $("#totalResidentialValuation").text(formatNumber(total));
    }


    // =========================================
    // 15. LAND CALCULATOR EVENTS
    // =========================================

    $("#docGross, #docGrossUnit").on("input change", calculateDocumentGross);

    $("#docNet, #docNetUnit").on("input change", calculateDocumentNet);

    $("#visitNet, #visitNetUnit").on("input change", calculateVisitNet);

    $("#enquiryRateInput, #enquiryRateUnit").on("input change", calculateEnquiryRate);

    $("#rate").on("input change", calculateLandValuation);

    $("#selectedArea").on("change", calculateLandValuation);


    // =========================================
    // 16. RESIDENTIAL AREA EVENTS
    // =========================================

    $("#constructionDocArea, #constructionDocUnit, #constructionDocType")
        .on("input change", calculateDocumentedArea);

    $("#constructionVisitArea, #constructionVisitType")
        .on("input change", calculateVisitedArea);

    $("#builtupMultiplier, #superbuiltupMultiplier")
        .on("input change", function () {

            calculateDocumentedArea();

            calculateVisitedArea();

        });


    // =========================================
    // 17. RESIDENTIAL CONSTRUCTION COST EVENTS
    // =========================================

    $("#constructionRate, #constructionSelectedArea")
        .on("input change", calculateConstructionCost);


    // =========================================
    // 18. RESIDENTIAL INQUIRY EVENTS
    // =========================================

    $("#unitValue").on("input change", calculateInquiry);

    $("#residentialLandRate, #residentialSelectedArea")
        .on("input change", calculateInquiry);


    // =========================================
    // 19. RESIDENTIAL AMENITIES EVENTS
    // =========================================

    $("#amenitiesAmount").on(
        "input change",
        calculateFinalResidentialValuation
    );


    // =========================================
    // 20. OFFICE CALCULATOR - SECTIONS 1, 2 AND 3
    // =========================================

    let officeDocumentAreas = {
        docCA: 0,
        docBUA: 0,
        docSBUA: 0
    };

    let officeVisitedAreas = {
        visitCA: 0
    };

    let officeInquiryAmount = 0;

    let officeCostValue = 0;


    // OFFICE MULTIPLIERS

    function getOfficeMultiplier(type) {

        if (type === "carpet") {
            return 1;
        }

        if (type === "builtup") {
            let value = parseFloat($("#officeBuiltupMultiplier").val());

            return Number.isFinite(value) && value > 0 ? value : 0;
        }

        if (type === "superbuiltup") {
            let value = parseFloat($("#officeSuperbuiltupMultiplier").val());

            return Number.isFinite(value) && value > 0 ? value : 0;
        }

        return 1;
    }


    // 1 AND 2. OFFICE DOCUMENTED AREA
    // Input is Document CA.
    // BUA = CA * BUA Multiplier
    // SBUA = CA * SBUA Multiplier

    function calculateOfficeDocumentArea() {

        let enteredArea = parseFloat($("#officeDocArea").val()) || 0;

        let unit = $("#officeDocUnit").val();

        let ca = convertToSqFt(enteredArea, unit);

        let bua = ca * getOfficeMultiplier("builtup");

        let sbua = ca * getOfficeMultiplier("superbuiltup");

        officeDocumentAreas.docCA = ca;
        officeDocumentAreas.docBUA = bua;
        officeDocumentAreas.docSBUA = sbua;

        $("#officeDocCA").text(formatNumber(ca));

        $("#officeDocBUA").text(formatNumber(bua));

        $("#officeDocSBUA").text(formatNumber(sbua));

        calculateOfficeInquiry();
    }


    // 3. OFFICE VISITED AREA
    // Visited Area calculates CA only.

    function calculateOfficeVisitedArea() {

        let enteredArea = parseFloat($("#officeVisitArea").val()) || 0;

        officeVisitedAreas.visitCA = enteredArea;

        $("#officeVisitCA").text(formatNumber(enteredArea));

        calculateOfficeInquiry();
    }


    // 4. OFFICE INQUIRY

    function getSelectedOfficeArea(selectedArea) {

        if (officeDocumentAreas[selectedArea] !== undefined) {
            return officeDocumentAreas[selectedArea];
        }

        if (officeVisitedAreas[selectedArea] !== undefined) {
            return officeVisitedAreas[selectedArea];
        }

        return 0;
    }

    function getPositiveOfficeNumber(selector) {

        let value = parseFloat($(selector).val());

        return Number.isFinite(value) && value > 0 ? value : 0;
    }

    function calculateOfficeInquiryOption1() {

        let unitValue = getPositiveOfficeNumber("#officeUnitValue");

        let selectedArea = $("#officeSelectedArea").val();

        let area = getSelectedOfficeArea(selectedArea);

        let amount = area > 0 ? unitValue / area : 0;

        $("#officeDisplayUnitValue").text(formatNumber(unitValue));

        $("#officeInquirySelectedArea").text(formatNumber(area));

        $("#officeUnitAmount").text(formatNumber(amount));

        return amount;
    }

    function calculateOfficeInquiryOption2() {

        let ratePerSqFt = getPositiveOfficeNumber("#officeSqFtRate");

        $("#officeSqFtAmount").text(formatNumber(ratePerSqFt));

        return ratePerSqFt;
    }

    function calculateOfficeInquiry() {

        let option1Value = calculateOfficeInquiryOption1();

        let option2Value = calculateOfficeInquiryOption2();

        let selectedOption = $("#officeInquiryOption").val();

        let selectedValue = 0;

        if (selectedOption === "option1") {
            selectedValue = option1Value;
        }
        else if (selectedOption === "option2") {
            selectedValue = option2Value;
        }

        officeInquiryAmount = selectedValue;

        $("#officeSelectedInquiryValue").text(formatNumber(selectedValue));

        calculateOfficeCost();
    }


    // 5. OFFICE COST

    function calculateOfficeCost() {

        let selectedArea = $("#officeCostSelectedArea").val();

        let area = getSelectedOfficeArea(selectedArea);

        let cost = area * officeInquiryAmount;

        officeCostValue = cost;

        $("#officeCostAreaResult").text(formatNumber(area));

        $("#officeCostRateResult").text(formatNumber(officeInquiryAmount));

        $("#officeCostValuation").text(formatNumber(cost));

        calculateOfficeFinalValuation();
    }


    // 6 AND 7. OFFICE AMENITIES & FINAL VALUATION

    function calculateOfficeFinalValuation() {

        let amenities = getPositiveOfficeNumber("#officeAmenitiesAmount");

        let total = officeCostValue + amenities;

        $("#officeFinalCostValue").text(formatNumber(officeCostValue));

        $("#officeFinalAmenitiesValue").text(formatNumber(amenities));

        $("#officeTotalValuation").text(formatNumber(total));
    }


    // OFFICE EVENTS

    $("#officeDocArea, #officeDocUnit").on(
        "input change",
        calculateOfficeDocumentArea
    );

    $("#officeVisitArea").on(
        "input change",
        calculateOfficeVisitedArea
    );

    $("#officeBuiltupMultiplier, #officeSuperbuiltupMultiplier").on(
        "input change",
        calculateOfficeDocumentArea
    );

    $("#officeInquiryOption").on("change", function () {

        let selectedOption = $(this).val();

        $("#officeInquiryOption1").hide();
        $("#officeInquiryOption2").hide();

        if (selectedOption === "option1") {
            $("#officeInquiryOption1").show();
        }
        else if (selectedOption === "option2") {
            $("#officeInquiryOption2").show();
        }

        calculateOfficeInquiry();
    });

    $("#officeUnitValue").on("input change", calculateOfficeInquiry);

    $("#officeSqFtRate, #officeSelectedArea").on(
        "input change",
        calculateOfficeInquiry
    );

    $("#officeCostSelectedArea").on("change", calculateOfficeCost);

    $("#officeAmenitiesAmount").on("input change", calculateOfficeFinalValuation);


    // INITIAL OFFICE CALCULATIONS

    calculateOfficeDocumentArea();

    calculateOfficeVisitedArea();

    $("#officeInquiryOption").val("").trigger("change");

    calculateOfficeCost();

    calculateOfficeFinalValuation();


    // =========================================
    // 21. INITIAL CALCULATIONS
    // =========================================

    calculateDocumentGross();

    calculateDocumentNet();

    calculateVisitNet();

    calculateEnquiryRate();

    calculateDocumentedArea();

    calculateVisitedArea();

    calculateConstructionCost();

    calculateInquiry();

    calculateFinalResidentialValuation();


    // Initially no Residential Inquiry option is selected

    $("#inquiryOption").val("").trigger("change");


    // Default Property Type

    $("#propertyType").val("land").trigger("change");

});