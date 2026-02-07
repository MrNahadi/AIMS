#!/bin/bash

# Colors
ORANGE='\033[38;5;208m'
CYAN='\033[36m'
GREEN='\033[32m'
YELLOW='\033[33m'
RED='\033[31m'
BOLD='\033[1m'
NC='\033[0m' # No Color

clear

# AIMS ASCII Art in Orange
echo -e "${ORANGE}"
echo ' █████╗ ██╗███╗   ███╗███████╗'
echo '██╔══██╗██║████╗ ████║██╔════╝'
echo '███████║██║██╔████╔██║███████╗'
echo '██╔══██║██║██║╚██╔╝██║╚════██║'
echo '██║  ██║██║██║ ╚═╝ ██║███████║'
echo '╚═╝  ╚═╝╚═╝╚═╝     ╚═╝╚══════╝'
echo -e "${NC}"
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║${NC}       ${ORANGE}🧹${NC}  ${BOLD}A.I.M.S - Project Cleanup${NC}                         ${ORANGE}🧹${NC}       ${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀${NC}"
echo ""

# Track total space freed
TOTAL_FREED=0

get_dir_size() {
    if [ -d "$1" ]; then
        du -sb "$1" 2>/dev/null | awk '{print $1}'
    else
        echo 0
    fi
}

format_size() {
    local bytes=$1
    if [ "$bytes" -ge 1073741824 ]; then
        echo "$(awk "BEGIN {printf \"%.1f\", $bytes/1073741824}") GB"
    elif [ "$bytes" -ge 1048576 ]; then
        echo "$(awk "BEGIN {printf \"%.1f\", $bytes/1048576}") MB"
    elif [ "$bytes" -ge 1024 ]; then
        echo "$(awk "BEGIN {printf \"%.1f\", $bytes/1024}") KB"
    else
        echo "${bytes} B"
    fi
}

# ─────────────────────────────────────────────────────────────────────
# [1/5] Backend cleanup
# ─────────────────────────────────────────────────────────────────────
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[1/5]${NC} ${CYAN}Cleaning backend caches & artifacts...${NC}                        ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"

# __pycache__ directories
PYCACHE_SIZE=0
while IFS= read -r -d '' dir; do
    SIZE=$(get_dir_size "$dir")
    PYCACHE_SIZE=$((PYCACHE_SIZE + SIZE))
    rm -rf "$dir"
done < <(find backend -name "__pycache__" -type d -print0 2>/dev/null)

if [ "$PYCACHE_SIZE" -gt 0 ]; then
    TOTAL_FREED=$((TOTAL_FREED + PYCACHE_SIZE))
    echo -e "  ${GREEN}✓${NC} Removed __pycache__ directories ($(format_size $PYCACHE_SIZE))"
else
    echo -e "  ${YELLOW}–${NC} No __pycache__ directories found"
fi

# .pytest_cache
if [ -d "backend/.pytest_cache" ]; then
    SIZE=$(get_dir_size "backend/.pytest_cache")
    TOTAL_FREED=$((TOTAL_FREED + SIZE))
    rm -rf backend/.pytest_cache
    echo -e "  ${GREEN}✓${NC} Removed backend/.pytest_cache ($(format_size $SIZE))"
fi

# *.pyc files
FOUND_PYC=$(find backend -name "*.pyc" -type f 2>/dev/null)
if [ -n "$FOUND_PYC" ]; then
    find backend -name "*.pyc" -type f -delete 2>/dev/null
    echo -e "  ${GREEN}✓${NC} Removed .pyc files"
else
    echo -e "  ${YELLOW}–${NC} No .pyc files found"
fi

echo ""

# ─────────────────────────────────────────────────────────────────────
# [2/5] Frontend cleanup
# ─────────────────────────────────────────────────────────────────────
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[2/5]${NC} ${CYAN}Cleaning frontend build & dependencies...${NC}                     ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"

if [ -d "frontend/node_modules" ]; then
    SIZE=$(get_dir_size "frontend/node_modules")
    TOTAL_FREED=$((TOTAL_FREED + SIZE))
    rm -rf frontend/node_modules
    echo -e "  ${GREEN}✓${NC} Removed node_modules ($(format_size $SIZE))"
else
    echo -e "  ${YELLOW}–${NC} node_modules not found (already clean)"
fi

if [ -d "frontend/build" ]; then
    SIZE=$(get_dir_size "frontend/build")
    TOTAL_FREED=$((TOTAL_FREED + SIZE))
    rm -rf frontend/build
    echo -e "  ${GREEN}✓${NC} Removed frontend build ($(format_size $SIZE))"
else
    echo -e "  ${YELLOW}–${NC} frontend/build not found (already clean)"
fi

echo ""

# ─────────────────────────────────────────────────────────────────────
# [3/5] Notebook cleanup
# ─────────────────────────────────────────────────────────────────────
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[3/5]${NC} ${CYAN}Cleaning notebook checkpoints...${NC}                              ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"

CHECKPOINT_SIZE=0
while IFS= read -r -d '' dir; do
    SIZE=$(get_dir_size "$dir")
    CHECKPOINT_SIZE=$((CHECKPOINT_SIZE + SIZE))
    rm -rf "$dir"
done < <(find notebooks -name ".ipynb_checkpoints" -type d -print0 2>/dev/null)

if [ "$CHECKPOINT_SIZE" -gt 0 ]; then
    TOTAL_FREED=$((TOTAL_FREED + CHECKPOINT_SIZE))
    echo -e "  ${GREEN}✓${NC} Removed .ipynb_checkpoints ($(format_size $CHECKPOINT_SIZE))"
else
    echo -e "  ${YELLOW}–${NC} No notebook checkpoints found"
fi

echo ""

# ─────────────────────────────────────────────────────────────────────
# [4/5] Root-level cleanup
# ─────────────────────────────────────────────────────────────────────
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[4/5]${NC} ${CYAN}Cleaning root-level test artifacts & caches...${NC}                ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"

if [ -d ".pytest_cache" ]; then
    SIZE=$(get_dir_size ".pytest_cache")
    TOTAL_FREED=$((TOTAL_FREED + SIZE))
    rm -rf .pytest_cache
    echo -e "  ${GREEN}✓${NC} Removed .pytest_cache ($(format_size $SIZE))"
else
    echo -e "  ${YELLOW}–${NC} No .pytest_cache found"
fi

# Root __pycache__
if [ -d "__pycache__" ]; then
    SIZE=$(get_dir_size "__pycache__")
    TOTAL_FREED=$((TOTAL_FREED + SIZE))
    rm -rf __pycache__
    echo -e "  ${GREEN}✓${NC} Removed root __pycache__ ($(format_size $SIZE))"
fi

# Log files
LOG_SIZE=0
for f in backend.log backend_log.txt; do
    if [ -f "$f" ]; then
        SIZE=$(stat -c%s "$f" 2>/dev/null || echo 0)
        LOG_SIZE=$((LOG_SIZE + SIZE))
        rm -f "$f"
    fi
done
if [ "$LOG_SIZE" -gt 0 ]; then
    TOTAL_FREED=$((TOTAL_FREED + LOG_SIZE))
    echo -e "  ${GREEN}✓${NC} Removed log files ($(format_size $LOG_SIZE))"
else
    echo -e "  ${YELLOW}–${NC} No log files found"
fi

# Stray .pyc at root
find . -maxdepth 1 -name "*.pyc" -type f -delete 2>/dev/null

echo ""

# ─────────────────────────────────────────────────────────────────────
# [5/5] Virtual environment cleanup (optional)
# ─────────────────────────────────────────────────────────────────────
echo -e "${ORANGE}┌─────────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${ORANGE}│${NC} ${BOLD}[5/5]${NC} ${CYAN}Virtual environment cleanup...${NC}                                ${ORANGE}│${NC}"
echo -e "${ORANGE}└─────────────────────────────────────────────────────────────────────┘${NC}"

VENV_FOUND=false
for VDIR in venv backend/venv; do
    if [ -d "$VDIR" ]; then
        VENV_FOUND=true
        SIZE=$(get_dir_size "$VDIR")
        echo -e "  ${YELLOW}?${NC} Found ${BOLD}${VDIR}/${NC} ($(format_size $SIZE))"
        echo -ne "    Remove it? [y/N]: "
        read -r REPLY
        if [[ "$REPLY" =~ ^[Yy]$ ]]; then
            TOTAL_FREED=$((TOTAL_FREED + SIZE))
            rm -rf "$VDIR"
            echo -e "    ${GREEN}✓${NC} Removed ${VDIR}/"
        else
            echo -e "    ${YELLOW}–${NC} Kept ${VDIR}/"
        fi
    fi
done

if [ "$VENV_FOUND" = false ]; then
    echo -e "  ${YELLOW}–${NC} No virtual environments found"
fi

echo ""

# ─────────────────────────────────────────────────────────────────────
# Summary
# ─────────────────────────────────────────────────────────────────────
echo -e "${YELLOW}▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀${NC}"
echo ""
echo -e "${GREEN}${BOLD}"
echo '     ██████╗██╗     ███████╗ █████╗ ███╗   ██╗██╗'
echo '    ██╔════╝██║     ██╔════╝██╔══██╗████╗  ██║██║'
echo '    ██║     ██║     █████╗  ███████║██╔██╗ ██║██║'
echo '    ██║     ██║     ██╔══╝  ██╔══██║██║╚██╗██║╚═╝'
echo '    ╚██████╗███████╗███████╗██║  ██║██║ ╚████║██╗'
echo '     ╚═════╝╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝'
echo -e "${NC}"
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║${NC}              ${ORANGE}✨${NC} ${BOLD}Cleanup Complete!${NC}                         ${ORANGE}✨${NC}         ${CYAN}║${NC}"
echo -e "${CYAN}╠══════════════════════════════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║${NC}                                                                      ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}   ${ORANGE}📦 Space freed:${NC}  $(format_size $TOTAL_FREED)                                               ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}                                                                      ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}   ${YELLOW}ℹ${NC}  To rebuild the project, run:  ${CYAN}./build.sh${NC}                        ${CYAN}║${NC}"
echo -e "${CYAN}║${NC}                                                                      ${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
